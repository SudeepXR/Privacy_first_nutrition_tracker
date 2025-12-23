import requests
import json

OLLAMA_URL = "http://localhost:11434/api/generate"
MODEL = "qwen3:8b"   # or whatever you installed

def generate_recommendations(payload):
    prompt = f"""
You are a health and nutrition assistant.

Based on the following user's daily data, generate 3-5 actionable recommendations.
Each recommendation should have:
- title
- description
- priority (high / medium / low)

Respond ONLY in JSON.

DATA:
{json.dumps(payload, indent=2)}
"""

    response = requests.post(
        OLLAMA_URL,
        json={
            "model": MODEL,
            "prompt": prompt,
            "stream": False
        },
        timeout=120
    )

    response.raise_for_status()
    output = response.json()["response"]

    return json.loads(output)
