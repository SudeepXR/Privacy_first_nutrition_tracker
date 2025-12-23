import sqlite3

DB = "nutrition.db"

conn = sqlite3.connect(DB)
cur = conn.cursor()

# ---------- INGREDIENTS ----------
cur.execute("""
CREATE TABLE IF NOT EXISTS ingredients (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT UNIQUE,
    calories REAL,
    protein REAL,
    carbs REAL,
    fat REAL,
    fiber REAL
)
""")

# ---------- DISHES ----------
cur.execute("""
CREATE TABLE IF NOT EXISTS dishes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT UNIQUE,
    calories REAL,
    protein REAL,
    carbs REAL,
    fat REAL,
    grams_per_serving REAL
)
""")

# ---------- ALIASES ----------
cur.execute("""
CREATE TABLE IF NOT EXISTS aliases (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    alias TEXT UNIQUE,
    maps_to TEXT,
    type TEXT CHECK(type IN ('ingredient','dish'))
)
""")



cur.execute("""
CREATE TABLE IF NOT EXISTS foods (
    id INTEGER PRIMARY KEY,
    name TEXT,
    calories REAL,
    protein REAL,
    carbs REAL,
    fat REAL,
    fiber REAL
)
""")

# --- USER MEAL LOG TABLES ---

cur.execute("""
CREATE TABLE IF NOT EXISTS meals (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT NOT NULL,
    time TEXT NOT NULL,
    meal_type TEXT NOT NULL,
    source TEXT NOT NULL,

    calories REAL,
    protein REAL,
    carbs REAL,
    fat REAL,
    fiber REAL,

    created_at TEXT DEFAULT CURRENT_TIMESTAMP
)
""")

cur.execute("""
CREATE TABLE IF NOT EXISTS meal_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    meal_id INTEGER NOT NULL,

    food_name TEXT,
    grams REAL,

    calories REAL,
    protein REAL,
    carbs REAL,
    fat REAL,
    fiber REAL,

    item_type TEXT,

    FOREIGN KEY (meal_id) REFERENCES meals(id)
)
""")

cur.execute("""
CREATE TABLE IF NOT EXISTS daily_feelings (
    date TEXT PRIMARY KEY,

    energy INTEGER,
    hunger INTEGER,
    fullness INTEGER,
    mood INTEGER,
    focus INTEGER,
    sleep INTEGER,
    digestion INTEGER,

    cravings TEXT,
    discomfort TEXT,

    workout INTEGER,
    workout_quality INTEGER,

    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP
)
            """)



conn.commit()
conn.close()

print("✅ Fresh database initialized")
