import sqlite3

DB = "nutrition.db"

ALIASES = {
    # dosa / idli
    "set dosa": "masala dosa",
    "benne masala dosa": "masala dosa",
    "rava idli": "idli",
    "thatte idli": "idli",

    # rice variants
    "chitranna": "lemon rice",
    "jeera rice": "lemon rice",
    "ghee rice": "lemon rice",
    "coconut rice": "lemon rice",

    # fried rice
    "egg fried rice": "veg fried rice",
    "chicken fried rice": "veg fried rice",
    "schezwan fried rice": "veg fried rice",

    # manchurian
    "baby corn manchurian": "gobi manchurian",
    "chicken manchurian": "gobi manchurian",
    "gobi 65": "gobi manchurian",
    "paneer 65": "gobi manchurian",

    # curries
    "palak paneer": "paneer butter masala",
    "kadai chicken": "chicken tikka masala",
    "chilli chicken": "gobi manchurian",
    "lemon chicken": "chicken tikka masala",

    # biryani family
    "donne biryani": "veg fried rice",
    "hyderabadi biryani": "veg fried rice",
    "ambur biryani": "veg fried rice",
    "thalassery biryani": "veg fried rice",

    # sweets
    "rasgulla": "gulab jamun",
    "rasmalai": "gulab jamun",
    "jalebi": "gulab jamun",
    "rabri": "gulab jamun"
}

conn = sqlite3.connect(DB)
cur = conn.cursor()

for alias, target in ALIASES.items():
    cur.execute("""
        INSERT INTO aliases (alias, maps_to, type)
        VALUES (?, ?, 'dish')
    """, (alias, target))

conn.commit()
conn.close()

print(f"✅ Inserted {len(ALIASES)} aliases")
