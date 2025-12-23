import sqlite3

DB = "nutrition.db"

INGREDIENTS = {
    # grains & flours
    "rice": (1.30,0.025,0.28,0.002,0.004),
    "wheat flour": (3.64,0.12,0.76,0.015,0.12),
    "maida": (3.64,0.10,0.76,0.01,0.03),
    "ragi flour": (3.36,0.07,0.72,0.013,0.11),
    "jowar flour": (3.29,0.11,0.72,0.03,0.15),
    "bajra flour": (3.61,0.11,0.67,0.05,0.11),
    "oats": (3.89,0.17,0.66,0.07,0.11),

    # pulses
    "toor dal": (3.43,0.22,0.63,0.017,0.16),
    "moong dal": (3.47,0.24,0.59,0.012,0.16),
    "chana dal": (3.64,0.22,0.61,0.06,0.15),
    "rajma": (3.33,0.24,0.60,0.01,0.25),
    "chole": (3.64,0.19,0.61,0.06,0.17),

    # vegetables
    "potato": (0.77,0.02,0.17,0.001,0.022),
    "onion": (0.40,0.011,0.09,0.001,0.017),
    "tomato": (0.18,0.009,0.04,0.002,0.012),
    "spinach": (0.23,0.029,0.036,0.004,0.022),
    "brinjal": (0.25,0.01,0.06,0.002,0.03),
    "capsicum": (0.20,0.009,0.05,0.002,0.015),
    "cauliflower": (0.25,0.019,0.05,0.003,0.02),

    # fruits
    "banana": (0.89,0.011,0.23,0.003,0.026),
    "apple": (0.52,0.003,0.14,0.002,0.024),
    "mango": (0.60,0.008,0.15,0.004,0.016),
    "watermelon": (0.30,0.006,0.08,0.002,0.004),
    "papaya": (0.43,0.005,0.11,0.003,0.017),

    # dairy & protein
    "milk": (0.42,0.033,0.05,0.01,0),
    "curd": (0.59,0.10,0.04,0.03,0),
    "paneer": (2.65,0.18,0.02,0.20,0),
    "egg": (1.55,0.13,0.01,0.11,0),
    "chicken": (1.65,0.31,0,0.036,0),
    "mutton": (2.94,0.25,0,0.21,0),
    "fish": (1.20,0.22,0,0.02,0),

    # fats & sugar
    "oil": (9.0,0,0,1.0,0),
    "ghee": (9.0,0,0,1.0,0),
    "butter": (7.17,0.01,0,0.81,0),
    "sugar": (3.87,0,1.0,0,0)
}

conn = sqlite3.connect(DB)
cur = conn.cursor()

for name, vals in INGREDIENTS.items():
    cur.execute("""
        INSERT INTO ingredients
        (name, calories, protein, carbs, fat, fiber)
        VALUES (?, ?, ?, ?, ?, ?)
    """, (name, *vals))

conn.commit()
conn.close()

print(f"✅ Inserted {len(INGREDIENTS)} ingredients")
