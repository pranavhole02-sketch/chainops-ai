from typing import Any

import httpx

from app.core.config import get_settings
from app.modules.ai_copilot.safety import enforce_ai_safety_policy

SYSTEM_PROMPT = (
    "You are ChainOps AI. Help operators investigate Web3 production incidents. "
    "Separate observed evidence from hypotheses and never provide trading advice."
)


def generate_ai_response(prompt: str, context: list[str] | None = None) -> dict:
    settings = get_settings()
    context_text = "\n".join(context or [])
    provider = "groq" if settings.groq_api_key else "local"
    if not settings.groq_api_key:
        draft = (
            "Observed evidence: demo telemetry shows RPC latency above threshold and "
            "recent wallet-risk signals.\n\n"
            f"AI hypothesis: based on the question, '{prompt}', provider degradation "
            "is the most likely operational cause."
        )
    else:
        draft = _generate_with_groq(
            api_key=settings.groq_api_key,
            base_url=settings.groq_api_base_url,
            model=settings.groq_model,
            prompt=prompt,
            context_text=context_text,
        )
    result = enforce_ai_safety_policy(prompt, draft)
    return {
        "content": result.content,
        "refused": result.refused,
        "model": settings.groq_model if settings.groq_api_key else "demo-safe-local",
        "provider": provider,
        "sources": [{"title": "Demo incident telemetry", "snippet": item[:240]} for item in (context or [])],
    }


def _generate_with_groq(
    *,
    api_key: str,
    base_url: str,
    model: str,
    prompt: str,
    context_text: str,
) -> str:
    try:
        with httpx.Client(timeout=20.0) as client:
            response = client.post(
                f"{base_url.rstrip('/')}/chat/completions",
                headers={
                    "Authorization": f"Bearer {api_key}",
                    "Content-Type": "application/json",
                },
                json={
                    "model": model,
                    "messages": _build_messages(prompt, context_text),
                    "temperature": 0.2,
                },
            )
            response.raise_for_status()
            return _extract_groq_content(response.json())
    except (httpx.HTTPError, KeyError, IndexError, TypeError, ValueError):
        return (
            "Observed evidence: retrieved workspace context is available, but Groq generation "
            "is currently unavailable.\n\n"
            "AI hypothesis: review the incident telemetry and provider health before escalating."
        )


def _build_messages(prompt: str, context_text: str) -> list[dict[str, str]]:
    return [
        {
            "role": "system",
            "content": SYSTEM_PROMPT,
        },
        {
            "role": "user",
            "content": f"Question: {prompt}\n\nContext:\n{context_text}",
        },
    ]


def _extract_groq_content(payload: dict[str, Any]) -> str:
    choices = payload["choices"]
    if not isinstance(choices, list) or not choices:
        raise ValueError("Groq response did not include choices")
    first_choice = choices[0]
    if not isinstance(first_choice, dict):
        raise ValueError("Groq response choice is invalid")
    message = first_choice["message"]
    if not isinstance(message, dict):
        raise ValueError("Groq response message is invalid")
    content = message["content"]
    if not isinstance(content, str) or not content.strip():
        raise ValueError("Groq response content is empty")
    return content
