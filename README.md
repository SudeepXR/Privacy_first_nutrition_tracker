
# Project Title

A brief description of what this project does and who it's for

# DTL — Nutrition Assistant

Lightweight nutrition analysis app with a Flask backend and a Next.js frontend.

- Backend: [app.py](app.py) (Flask) — core routes and API.
- Image analysis: [`analyze_image`](image_analyzer.py) in [image_analyzer.py](image_analyzer.py).
- Assistant (LLM): [`ask_assistant`](assistant.py) in [assistant.py](assistant.py) (defaults to Ollama at `http://localhost:11434`).
- Recommendations LLM helpers: [`generate_recommendations`](llm.py) in [llm.py](llm.py).
- DB helper / schema initializer: [db/init_db.py](db/init_db.py) (creates `db/nutrition.db`).

Quick project layout
- Backend
  - [app.py](app.py) — Flask app and routes (upload, /assistant, /meals, /feelings, …).
  - [image_analyzer.py](image_analyzer.py) — image -> food item analysis.
  - [assistant.py](assistant.py) — wrapper for the local LLM.
  - [llm.py](llm.py) — recommendation generation.
  - [db/](db/) — DB files and initializer ([db/init_db.py](db/init_db.py)).
- Frontend (Next.js)
  - [frontend/](frontend/) — Next app. See [frontend/package.json](frontend/package.json).
  - Main pages: [frontend/app/assistant/page.tsx](frontend/app/assistant/page.tsx), [frontend/app/nutrition/page.tsx](frontend/app/nutrition/page.tsx), [frontend/app/manual/page.tsx](frontend/app/manual/page.tsx)

Quickstart (dev)
1. Backend
   - Create & activate a Python virtualenv:
     - python -m venv .venv && source .venv/bin/activate (or Windows equivalent)
   - Install minimal deps (if you don't have a freeze file):  
     pip install flask flask-cors requests
   - Initialize DB (creates `db/nutrition.db`):  
     python db/init_db.py
   - Start server (port 5000 expected by the frontend):  
     python app.py
2. Frontend
   - From repository root:
     cd frontend
     npm install   # or pnpm install
     npm run dev   # or pnpm dev
   - The frontend will call backend endpoints such as `/assistant` and `/meals`. See requests in [frontend/app/assistant/page.tsx](frontend/app/assistant/page.tsx) and [frontend/app/nutrition/page.tsx](frontend/app/nutrition/page.tsx).

API notes
- POST /assistant — forwarded to [`ask_assistant`](assistant.py) (LLM). Body: `{ "message": "..." }`.
- POST /upload — image upload → analyzed by [`analyze_image`](image_analyzer.py).
- POST /meals — store meal analysis (see [app.py](app.py) save route).

Configuration & external services
- The assistant uses Ollama by default. Configure `OLLAMA_URL` and `MODEL` in [assistant.py](assistant.py) or replace with your LLM endpoint.
- Frontend expects the backend at `http://localhost:5000` (see fetch calls in [frontend/app/assistant/page.tsx](frontend/app/assistant/page.tsx) and [frontend/app/nutrition/page.tsx](frontend/app/nutrition/page.tsx)).
rontend/app/nutrition/page.tsx](frontend/app/nutrition/page.tsx)



