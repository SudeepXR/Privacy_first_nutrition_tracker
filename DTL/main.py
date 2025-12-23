import sqlite3
import torch
import clip
from PIL import Image
from rapidfuzz import process

# -----------------------------
# CONFIG
# -----------------------------
IMAGE_PATH = "image.png"
DB_PATH = "db/nutrition.db"
CONFIDENCE_THRESHOLD = 0.25

# -----------------------------
# LOAD CLIP (GPU Optimized)
# -----------------------------
# We use standard precision (Float32) to avoid LayerNorm mismatch errors
device = "cuda" if torch.cuda.is_available() else "cpu"
model, preprocess = clip.load("ViT-B/32", device=device, jit=False)



# -----------------------------
# BANGALORE-CENTRIC VISION LABELS
# -----------------------------
VISION_LABELS = [
    # South Indian
    "dosa","masala dosa","set dosa","neer dosa","idli","vada",
    "pongal","upma","rava dosa","uttapam","pathrode",

    # Rice
    "plain rice","curd rice","lemon rice","tomato rice","coconut rice",
    "sambar rice","bisibele bath","puliyogare","khara bath","chitranna",

    # North Indian
    "paneer curry","dal","rajma","chole","vegetable curry","palak paneer",
    "mixed veg curry","egg curry","korma",

    # Breads
    "chapati","roti","paratha","stuffed paratha","naan","kulcha",
    "rumali roti","poori","parotta",

    # Non-veg
    "chicken curry","chicken fry","chicken biryani","mutton curry",
    "mutton biryani","fish fry","fish curry","egg masala",
    "chicken kebab","tandoori chicken","chicken 65","pepper chicken",

    # Italian / Continental
    "pizza","pizza slice","margherita pizza","veg pizza","chicken pizza",
    "white sauce pasta","red sauce pasta","pink sauce pasta","pasta",
    "lasagna","garlic bread","bruschetta","calzone",

    # Fast food / cafe
    "burger","veg burger","chicken burger","sandwich","grilled sandwich",
    "club sandwich","french fries","peri peri fries","noodles",
    "fried noodles","shawarma","momos","spring rolls","cutlet",
    "samosa","pakoda",

    # Health / light
    "salad","caesar salad","greek salad","fruit bowl","sprouts",
    "boiled eggs","omelette","smoothie bowl","oats porridge",
    "veg thali","non veg thali",

    # Desserts
    "gulab jamun","rasgulla","laddu","mysore pak","halwa","kheer",
    "payasam","ice cream","brownie","cake","pastry","cheesecake",

    # Beverages
    "filter coffee","tea","masala tea","lemon tea","cold coffee",
    "milkshake","lassi","buttermilk","fresh juice","sugarcane juice",
    "tender coconut water"
]

# -----------------------------
# PROCESS IMAGE & TEXT
# -----------------------------
# preprocess() produces a Float32 tensor by default
image = preprocess(Image.open(IMAGE_PATH)).unsqueeze(0).to(device)
text_tokens = clip.tokenize(VISION_LABELS).to(device)

# -----------------------------
# RUN INFERENCE
# -----------------------------
with torch.no_grad():
    # We use standard float32 here to match the internal LayerNorm requirements
    logits_per_image, _ = model(image, text_tokens)
    probs = logits_per_image.softmax(dim=-1)

top_idx = probs.argmax().item()
confidence = probs[0][top_idx].item()
predicted_label = VISION_LABELS[top_idx]

print(f"\n🖼️  Detected food: {predicted_label}")
print(f"📊 Confidence: {round(confidence, 2)}")

# -----------------------------
# DATABASE MAPPING & NUTRITION
# -----------------------------
try:
    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()
    
    # Fetch all dish names for fuzzy matching
    cur.execute("SELECT name FROM dishes")
    dish_names = [row[0] for row in cur.fetchall()]

    # Map the AI label to the closest Database entry
    match, score, _ = process.extractOne(predicted_label, dish_names)
    
    if confidence < CONFIDENCE_THRESHOLD:
        print(f"\n⚠️  Low confidence prediction.")
        print(f"Closest DB match: {match}")
    else:
        print(f"✅ Mapped to DB dish: {match}")

    # Fetch final nutrition data
    cur.execute("""
        SELECT calories, protein, carbs, fat, grams_per_serving 
        FROM dishes 
        WHERE name = ?
    """, (match,))
    
    row = cur.fetchone()
    conn.close()

    if row:
        cal, prot, carbs, fat, grams = row
        print("\n🍽️  Estimated nutrition per serving")
        print("-" * 35)
        print(f"Serving size : {grams} g")
        print(f"Calories     : {round(cal * grams, 1)} kcal")
        print(f"Protein      : {round(prot * grams, 1)} g")
        print(f"Carbs        : {round(carbs * grams, 1)} g")
        print(f"Fat          : {round(fat * grams, 1)} g")
        print("-" * 35)
    else:
        print("❌ Nutrition data not found for this dish.")

except Exception as e:
    print(f"❌ Error accessing database: {e}")