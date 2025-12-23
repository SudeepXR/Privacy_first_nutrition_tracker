# image_analyzer.py

import sqlite3
import torch
import clip
from PIL import Image
from rapidfuzz import process
from io import BytesIO

# -----------------------------
# CONFIG
# -----------------------------
DB_PATH = "db/nutrition.db"
CONFIDENCE_THRESHOLD = 0.25

# -----------------------------
# LOAD CLIP (ONCE)
# -----------------------------
device = "cuda" if torch.cuda.is_available() else "cpu"
model, preprocess = clip.load("ViT-B/32", device=device, jit=False)

# -----------------------------
# LABEL SPACE
# -----------------------------
VISION_LABELS = [
    "dosa","masala dosa","set dosa","neer dosa","idli","vada",
    "pongal","upma","rava dosa","uttapam","pathrode",

    "plain rice","curd rice","lemon rice","tomato rice","coconut rice",
    "sambar rice","bisibele bath","puliyogare","khara bath","chitranna",

    "paneer curry","dal","rajma","chole","vegetable curry","palak paneer",
    "mixed veg curry","egg curry","korma",

    "chapati","roti","paratha","naan","kulcha","poori","parotta",

    "chicken curry","chicken fry","chicken biryani","mutton curry",
    "fish fry","egg masala","chicken 65",

    "pizza","pasta","burger","sandwich","french fries","noodles",

    "salad","fruit bowl","sprouts","omelette",

    "gulab jamun","ice cream","cake",

    "filter coffee","tea","milkshake"
]

# -----------------------------
# MAIN FUNCTION
# -----------------------------
def analyze_image(image_bytes):
    """
    Takes raw image bytes.
    Returns nutrition analysis JSON (same as /analyze).
    """

    # ---------- Load image ----------
    image = Image.open(BytesIO(image_bytes)).convert("RGB")
    image_tensor = preprocess(image).unsqueeze(0).to(device)
    text_tokens = clip.tokenize(VISION_LABELS).to(device)

    # ---------- Inference ----------
    with torch.no_grad():
        logits, _ = model(image_tensor, text_tokens)
        probs = logits.softmax(dim=-1)

    top_idx = probs.argmax().item()
    confidence = probs[0][top_idx].item()
    predicted_label = VISION_LABELS[top_idx]

    if confidence < CONFIDENCE_THRESHOLD:
        raise ValueError("Low confidence food detection")

    # ---------- DB Mapping ----------
    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()

    cur.execute("SELECT name FROM dishes")
    dish_names = [row[0] for row in cur.fetchall()]

    match, score, _ = process.extractOne(predicted_label, dish_names)

    cur.execute("""
        SELECT calories, protein, carbs, fat, grams_per_serving
        FROM dishes
        WHERE name = ?
    """, (match,))
    row = cur.fetchone()
    conn.close()

    if not row:
        raise ValueError("Nutrition data not found")

    calories, protein, carbs, fat, grams = row

    # ---------- Build response ----------
    item_nutrition = {
        "calories": round(calories * grams, 2),
        "protein": round(protein * grams, 2),
        "carbs": round(carbs * grams, 2),
        "fat": round(fat * grams, 2),
        "fiber": 0.0
    }

    return {
        "items": [
            {
                "input": predicted_label,
                "matched_to": match,
                "match_type": "vision",
                "type": "dish",
                "grams": grams,
                "nutrition": item_nutrition
            }
        ],
        "total": item_nutrition
    }
