from typing import Any, Dict, Optional, Tuple

from openai import OpenAI


def _usage_to_dict(usage: Any) -> Optional[Dict[str, Any]]:
    if usage is None:
        return None
    if isinstance(usage, dict):
        return usage
    to_dict = getattr(usage, "model_dump", None)
    if callable(to_dict):
        return to_dict()
    return None


def generate_with_openai(
    *,
    api_key: str,
    base_url: Optional[str] = None,
    model: str,
    prompt: str,
    temperature: float,
    max_tokens: int,
) -> Tuple[str, Optional[Dict[str, Any]]]:
    client = OpenAI(api_key=api_key, base_url=base_url) if base_url else OpenAI(api_key=api_key)
    resp = client.chat.completions.create(
        model=model,
        messages=[{"role": "user", "content": prompt}],
        temperature=temperature,
        max_tokens=max_tokens,
    )

    text = ""
    try:
        choice0 = resp.choices[0]
        message = getattr(choice0, "message", None)
        text = (getattr(message, "content", None) or "").strip()
    except Exception:
        text = str(resp)

    usage = _usage_to_dict(getattr(resp, "usage", None))
    return text, usage

