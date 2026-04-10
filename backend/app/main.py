import logging
import os
from typing import List

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from .providers.anthropic_adapter import generate_with_anthropic
from .providers.openai_adapter import generate_with_openai
from .schemas import GenerationRequest, GenerationResponse

logger = logging.getLogger("ai_jaeger")


def _get_allowed_origins() -> List[str]:
    raw = os.getenv("FRONTEND_ORIGIN", "http://localhost:5173")
    origins = [o.strip() for o in raw.split(",") if o.strip()]
    # Reasonable dev defaults.
    if "http://127.0.0.1:5173" not in origins:
        origins.append("http://127.0.0.1:5173")
    return origins


app = FastAPI(title="AI Jaeger")

app.add_middleware(
    CORSMiddleware,
    allow_origins=_get_allowed_origins(),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.post("/api/generate", response_model=GenerationResponse)
def generate(req: GenerationRequest) -> GenerationResponse:
    api_key = req.api_key.get_secret_value()

    try:
        # If a Base URL is provided, treat the request as OpenAI-compatible (gateway),
        # regardless of the provider selector. This supports setups like:
        # baseUrl=https://api.ai.kodekloud.com/v1 + model=anthropic/claude-...
        if req.base_url:
            text, usage = generate_with_openai(
                api_key=api_key,
                base_url=req.base_url,
                model=req.model,
                prompt=req.prompt,
                temperature=req.temperature,
                max_tokens=req.max_tokens,
            )
        elif req.provider == "openai":
            text, usage = generate_with_openai(
                api_key=api_key,
                base_url=None,
                model=req.model,
                prompt=req.prompt,
                temperature=req.temperature,
                max_tokens=req.max_tokens,
            )
        elif req.provider == "anthropic":
            text, usage = generate_with_anthropic(
                api_key=api_key,
                model=req.model,
                prompt=req.prompt,
                temperature=req.temperature,
                max_tokens=req.max_tokens,
            )
        else:
            raise HTTPException(status_code=400, detail="Unsupported provider")

        if not text:
            raise HTTPException(status_code=502, detail="Provider returned an empty response")

        return GenerationResponse(text=text, provider=req.provider, model=req.model, usage=usage)
    except HTTPException:
        raise
    except Exception as e:
        logger.exception("Provider call failed (provider=%s, model=%s)", req.provider, req.model)
        msg = str(e).strip()
        safe_detail = f"{type(e).__name__}: {msg}" if msg else type(e).__name__
        raise HTTPException(status_code=500, detail=f"Provider call failed ({safe_detail})")

