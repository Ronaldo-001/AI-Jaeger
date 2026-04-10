from typing import Any, Dict, Optional, Tuple

from anthropic import Anthropic


def _usage_to_dict(usage: Any) -> Optional[Dict[str, Any]]:
    if usage is None:
        return None
    if isinstance(usage, dict):
        return usage
    to_dict = getattr(usage, "model_dump", None)
    if callable(to_dict):
        return to_dict()
    return None


def generate_with_anthropic(
    *,
    api_key: str,
    model: str,
    prompt: str,
    temperature: float,
    max_tokens: int,
) -> Tuple[str, Optional[Dict[str, Any]]]:
    client = Anthropic(api_key=api_key)
    resp = client.messages.create(
        model=model,
        max_tokens=max_tokens,
        temperature=temperature,
        messages=[{"role": "user", "content": prompt}],
    )

    text_parts = []
    for block in getattr(resp, "content", []) or []:
        block_text = getattr(block, "text", None)
        if block_text is None:
            # Last-resort fallback if the SDK returns raw strings or a different shape.
            block_text = str(block)
        text_parts.append(block_text)

    text = "".join(text_parts).strip()
    usage = _usage_to_dict(getattr(resp, "usage", None))
    return text, usage

