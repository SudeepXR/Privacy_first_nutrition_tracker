from flask import Flask, request, jsonify
from flask_cors import CORS
import sqlite3
import difflib
from datetime import datetime, timedelta
from image_analyzer import analyze_image
from assistant import ask_assistant
import json
from datetime import date
from llm import generate_recommendations
import json

app = Flask(__name__)
CORS(app)


DB = "db/nutrition.db"

# -------------------- DB HELPERS -------------------- #

def get_db():
    conn = sqlite3.connect(DB)
    conn.row_factory = sqlite3.Row
    return conn

def normalize(text):
    return text.strip().lower()

def fetch_one(query, params):
    conn = get_db()
    cur = conn.cursor()
    cur.execute(query, params)
    row = cur.fetchone()
    conn.close()
    return row

# -------------------- MEAL CLASSIFICATION -------------------- #
def classify_meal(now=None):
    if not now:
        now = datetime.now()

    hour = now.hour

    if 5 <= hour <= 10:
        return "Breakfast"
    elif 11 <= hour <= 15:
        return "Lunch"
    elif 16 <= hour <= 18:
        return "Snack"
    else:
        return "Dinner"

# -------------------- SERVING SIZE -------------------- #

def get_dish_serving_size(dish_name):
    row = fetch_one(
        "SELECT grams_per_serving FROM dishes WHERE name = ?",
        (dish_name,)
    )
    return row["grams_per_serving"] if row and row["grams_per_serving"] else None


def update_dish_serving_size(dish_name, inferred_gps):
    dish_name = normalize(dish_name)

    conn = get_db()
    cur = conn.cursor()

    # overwrite directly (NO averaging)
    cur.execute(
        "UPDATE dishes SET grams_per_serving = ? WHERE name = ?",
        (inferred_gps, dish_name)
    )

    conn.commit()
    conn.close()

# -------------------- MATCHING HELPERS -------------------- #

def get_date_range(range_type):
    today = datetime.now().date()

    if range_type == "today":
        return today, today

    if range_type == "7days":
        return today - timedelta(days=6), today

    if range_type == "30days":
        return today - timedelta(days=29), today

    return None, None




def fuzzy_match_dish(name, threshold=0.75):
    conn = get_db()
    cur = conn.cursor()
    cur.execute("SELECT name FROM dishes")
    dishes = [row["name"] for row in cur.fetchall()]
    conn.close()

    matches = difflib.get_close_matches(
        name, dishes, n=1, cutoff=threshold
    )
    return matches[0] if matches else None


def substring_match_dish(name):
    conn = get_db()
    cur = conn.cursor()
    cur.execute("SELECT name FROM dishes")
    dishes = [row["name"] for row in cur.fetchall()]
    conn.close()

    matches = [d for d in dishes if name in d]

    # safe only if exactly ONE match
    if len(matches) == 1:
        return matches[0]

    return None

# -------------------- RESOLUTION LOGIC -------------------- #

def resolve_item(name):
    name = normalize(name)

    # 1️⃣ Exact ingredient
    ing = fetch_one("SELECT * FROM ingredients WHERE name = ?", (name,))
    if ing:
        return {
            "type": "ingredient",
            "matched_to": ing["name"],
            "nutrition": dict(ing),
            "match_type": "exact"
        }

    # 2️⃣ Exact dish
    dish = fetch_one("SELECT * FROM dishes WHERE name = ?", (name,))
    if dish:
        return {
            "type": "dish",
            "matched_to": dish["name"],
            "nutrition": dict(dish),
            "match_type": "exact"
        }

    # 3️⃣ Alias
    alias = fetch_one("SELECT * FROM aliases WHERE alias = ?", (name,))
    if alias:
        target = alias["maps_to"]

        if alias["type"] == "dish":
            dish = fetch_one("SELECT * FROM dishes WHERE name = ?", (target,))
            if dish:
                return {
                    "type": "dish",
                    "matched_to": dish["name"],
                    "nutrition": dict(dish),
                    "match_type": "alias"
                }

        if alias["type"] == "ingredient":
            ing = fetch_one("SELECT * FROM ingredients WHERE name = ?", (target,))
            if ing:
                return {
                    "type": "ingredient",
                    "matched_to": ing["name"],
                    "nutrition": dict(ing),
                    "match_type": "alias"
                }

    # 4️⃣ Fuzzy match (≥ 75%)
    fuzzy = fuzzy_match_dish(name)
    if fuzzy:
        dish = fetch_one("SELECT * FROM dishes WHERE name = ?", (fuzzy,))
        return {
            "type": "dish",
            "matched_to": dish["name"],
            "nutrition": dict(dish),
            "match_type": "fuzzy"
        }

    # 5️⃣ FULL-SUBSTRING match (safe fallback)
    substr = substring_match_dish(name)
    if substr:
        dish = fetch_one("SELECT * FROM dishes WHERE name = ?", (substr,))
        return {
            "type": "dish",
            "matched_to": dish["name"],
            "nutrition": dict(dish),
            "match_type": "substring"
        }

    return None

# -------------------- API -------------------- #

@app.route("/analyze", methods=["POST"])
def analyze():
    data = request.get_json()

    if not data or "items" not in data:
        return jsonify({"error": "Invalid input format"}), 400

    results = []
    totals = {k: 0.0 for k in ["calories", "protein", "carbs", "fat", "fiber"]}

    for item in data["items"]:
        name = item.get("name")
        grams = item.get("grams")
        servings = item.get("servings")

        if not name:
            return jsonify({"error": "Item name missing"}), 400

        resolved = resolve_item(name)
        if not resolved:
            return jsonify({
                "error": f"'{name}' not found in database"
            }), 404

        canonical = normalize(resolved["matched_to"])

        # -------- SERVINGS LOGIC -------- #
        if servings and grams and resolved["type"] == "dish":
            inferred = grams / servings
            update_dish_serving_size(canonical, inferred)

        elif servings:
            gps = get_dish_serving_size(canonical)
            if not gps:
                return jsonify({
                    "error": f"No serving size known for '{canonical}'"
                }), 400
            grams = servings * gps

        if not grams or grams <= 0:
            return jsonify({
                "error": "Provide grams or servings > 0"
            }), 400

        n = resolved["nutrition"]

        item_nutrition = {
            "calories": round(n["calories"] * grams, 2),
            "protein": round(n["protein"] * grams, 2),
            "carbs": round(n["carbs"] * grams, 2),
            "fat": round(n["fat"] * grams, 2),
            "fiber": round(n.get("fiber", 0) * grams, 2)
        }

        for k in totals:
            totals[k] += item_nutrition[k]

        results.append({
            "input": name,
            "matched_to": canonical,
            "match_type": resolved["match_type"],
            "type": resolved["type"],
            "grams": round(grams, 2),
            "nutrition": item_nutrition
        })

    totals = {k: round(v, 2) for k, v in totals.items()}

    return jsonify({
        "items": results,
        "total": totals
    })

@app.route("/meals", methods=["POST"])
def save_meal():
    data = request.get_json()

    if not data or "analysis" not in data:
        return jsonify({"error": "Missing analysis data"}), 400

    analysis = data["analysis"]
    source = data.get("source", "manual")

    if "total" not in analysis or "items" not in analysis:
        return jsonify({"error": "Invalid analysis format"}), 400

    now = datetime.now()
    meal_type = classify_meal(now)

    date = now.strftime("%Y-%m-%d")
    time = now.strftime("%H:%M")

    total = analysis["total"]
    items = analysis["items"]

    try:
        conn = get_db()
        cur = conn.cursor()

        # 1️⃣ Insert into meals table
        cur.execute("""
            INSERT INTO meals (
                date, time, meal_type, source,
                calories, protein, carbs, fat, fiber
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            date,
            time,
            meal_type,
            source,
            total["calories"],
            total["protein"],
            total["carbs"],
            total["fat"],
            total["fiber"]
        ))

        meal_id = cur.lastrowid

        # 2️⃣ Insert meal items
        for item in items:
            n = item["nutrition"]

            cur.execute("""
                INSERT INTO meal_items (
                    meal_id, food_name, grams,
                    calories, protein, carbs, fat, fiber, item_type
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                meal_id,
                item["input"],
                item["grams"],
                n["calories"],
                n["protein"],
                n["carbs"],
                n["fat"],
                n["fiber"],
                item["type"]
            ))

        conn.commit()
        conn.close()

        return jsonify({
            "status": "saved",
            "meal_id": meal_id,
            "meal_type": meal_type,
            "date": date,
            "time": time
        }), 201

    except Exception as e:
        return jsonify({"error": str(e)}), 500



@app.route("/meals", methods=["GET"])
def get_meals():
    range_type = request.args.get("range", "7days")

    start_date, end_date = get_date_range(range_type)
    if not start_date:
        return jsonify({"error": "Invalid range"}), 400

    try:
        conn = get_db()
        cur = conn.cursor()

        cur.execute("""
            SELECT
                id,
                date,
                time,
                meal_type,
                calories
            FROM meals
            WHERE date BETWEEN ? AND ?
            ORDER BY date DESC, time DESC
        """, (
            start_date.strftime("%Y-%m-%d"),
            end_date.strftime("%Y-%m-%d")
        ))

        rows = cur.fetchall()
        conn.close()

        meals = [
            {
                "id": row["id"],
                "date": row["date"],
                "time": row["time"],
                "type": row["meal_type"],
                "calories": row["calories"]
            }
            for row in rows
        ]

        return jsonify({
            "range": range_type,
            "count": len(meals),
            "meals": meals
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route("/analytics", methods=["GET"])
def get_analytics():
    range_type = request.args.get("range", "7days")

    start_date, end_date = get_date_range(range_type)
    if not start_date:
        return jsonify({"error": "Invalid range"}), 400

    try:
        conn = get_db()
        cur = conn.cursor()

        cur.execute("""
            SELECT
                date,
                SUM(calories) AS calories,
                SUM(protein) AS protein,
                SUM(carbs) AS carbs,
                SUM(fat) AS fat
                FROM meals
                WHERE date BETWEEN ? AND ?
                GROUP BY date
                ORDER BY date ASC
        """, (
            start_date.strftime("%Y-%m-%d"),
            end_date.strftime("%Y-%m-%d")
        ))

        rows = cur.fetchall()
        conn.close()

        data = []
        for row in rows:
            date_obj = datetime.strptime(row["date"], "%Y-%m-%d")
            data.append({
                "date": row["date"],
                "day": date_obj.strftime("%a"),
                "calories": round(row["calories"], 1),
                "protein": round(row["protein"], 1),
                "carbs": round(row["carbs"], 1),
                "fat": round(row["fat"], 1),
            })


        return jsonify({
            "range": range_type,
            "data": data
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/analyze-image", methods=["POST"])
def analyze_image_api():
    if "file" not in request.files:
        return jsonify({"error": "Image file missing"}), 400

    file = request.files["file"]

    if file.filename == "":
        return jsonify({"error": "No file selected"}), 400

    try:
        image_bytes = file.read()

        result = analyze_image(image_bytes)

        return jsonify(result), 200

    except ValueError as e:
        # for low confidence / no match
        return jsonify({"error": str(e)}), 400

    except Exception as e:
        return jsonify({"error": "Image analysis failed"}), 500


@app.route("/assistant", methods=["POST"])
def assistant_chat():
    data = request.get_json()

    if not data or "message" not in data:
        return jsonify({"error": "Message missing"}), 400

    try:
        reply = ask_assistant(data["message"])
        return jsonify({"reply": reply})

    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/feelings", methods=["POST"])
def save_feelings():
    data = request.get_json()
    if not data:
        return jsonify({"error": "Missing data"}), 400

    today = date.today().isoformat()

    try:
        conn = get_db()
        cur = conn.cursor()

        cur.execute("""
            INSERT INTO daily_feelings (
                date, energy, hunger, fullness, mood, focus, sleep, digestion,
                cravings, discomfort, workout, workout_quality, updated_at
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
            ON CONFLICT(date) DO UPDATE SET
                energy=excluded.energy,
                hunger=excluded.hunger,
                fullness=excluded.fullness,
                mood=excluded.mood,
                focus=excluded.focus,
                sleep=excluded.sleep,
                digestion=excluded.digestion,
                cravings=excluded.cravings,
                discomfort=excluded.discomfort,
                workout=excluded.workout,
                workout_quality=excluded.workout_quality,
                updated_at=CURRENT_TIMESTAMP
        """, (
            today,
            data["energy"],
            data["hunger"],
            data["fullness"],
            data["mood"],
            data["focus"],
            data["sleep"],
            data["digestion"],
            json.dumps(data["cravings"]),
            json.dumps(data["discomfort"]),
            int(data["workout"]) if data["workout"] is not None else None,
            data.get("workoutQuality")
        ))

        conn.commit()
        conn.close()

        return jsonify({"status": "saved", "date": today})

    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route("/recommendations/update", methods=["POST"])
def update_recommendations():
    today = date.today().isoformat()

    conn = get_db()
    cur = conn.cursor()

    # ---------- Get today's nutrition ----------
    cur.execute("""
        SELECT calories, protein, carbs, fat, fiber
        FROM meals
        WHERE date = ?
    """, (today,))
    meals = cur.fetchall()

    if not meals:
        conn.close()
        return jsonify({"error": "No meals logged today"}), 400

    nutrition = {
        "calories": sum(m["calories"] for m in meals),
        "protein": sum(m["protein"] for m in meals),
        "carbs": sum(m["carbs"] for m in meals),
        "fat": sum(m["fat"] for m in meals),
        "fiber": sum(m["fiber"] for m in meals),
    }

    # ---------- Get today's feelings ----------
    cur.execute("""
        SELECT *
        FROM daily_feelings
        WHERE date = ?
    """, (today,))
    feelings_row = cur.fetchone()
    conn.close()

    if not feelings_row:
        return jsonify({"error": "No feelings logged today"}), 400

    feelings = dict(feelings_row)
    feelings["cravings"] = json.loads(feelings["cravings"])
    feelings["discomfort"] = json.loads(feelings["discomfort"])

    payload = {
        "date": today,
        "nutrition": nutrition,
        "feelings": feelings
    }

    # ---------- Call LLM ----------
    try:
        recommendations = generate_recommendations(payload)
        return jsonify(recommendations)

    except Exception as e:  
        return jsonify({"error": str(e)}), 500

# -------------------- RUN -------------------- #

if __name__ == "__main__":
    app.run(debug=True)
