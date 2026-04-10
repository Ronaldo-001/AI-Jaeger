# AI-Jaeger

AI Jaeger is a smal l web app that lets you send a prompt to either **OpenAI** or **Anthropic** (per request API key) and see the generated response.

## Backend (FastAPI)

1. `cd backend`
2. Create & activate a virtual environment (example): `python -m venv .venv` then `source .venv/bin/activate`
3. Install dependencies: `pip install -r requirements.txt`
4. Start the server: `uvicorn app.main:app --reload --port 8000`

The backend exposes:
- `POST /api/generate`

### CORS

The backend allows requests from `FRONTEND_ORIGIN` (default: `http://localhost:5173`).

## Frontend (React + Vite + Tailwind)

1. `cd frontend`
2. Install dependencies: `npm install`
3. Start the dev server: `npm run dev`

The frontend is configured to proxy `/api` calls to the backend at `http://localhost:8000`.

## Usage

Open the frontend in your browser, select a provider, paste your API key, enter the model name and prompt, then click **Generate**.

API keys are **not persisted** (not stored in `localStorage` or on the server).