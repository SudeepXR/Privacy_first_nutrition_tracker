# test_image.py
from image_analyzer import analyze_image

with open("image.png", "rb") as f:
    result = analyze_image(f.read())

print(result)
