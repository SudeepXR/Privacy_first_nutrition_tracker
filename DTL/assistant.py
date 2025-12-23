import requests

OLLAMA_URL = "http://localhost:11434/api/generate"
MODEL = "qwen3:8b"

SYSTEM_PROMPT = """
You are a helpful nutrition assistant.
Give clear, practical, and safe nutrition advice.
Do NOT diagnose diseases.
Keep answers concise and friendly.
"""

def ask_assistant(user_message: str):
    payload = {
        "model": MODEL,
        "prompt": f"{SYSTEM_PROMPT}\n\nUser: {user_message}\nAssistant:",
        "stream": False
    }

    r = requests.post(OLLAMA_URL, json=payload, timeout=60)
    r.raise_for_status()
    return r.json()["response"]
