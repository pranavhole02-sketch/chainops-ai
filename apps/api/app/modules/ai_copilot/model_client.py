from app.core.config import get_settings
from app.modules.ai_copilot.safety import enforce_ai_safety_policy


def generate_ai_response(prompt: str, context: list[str] | None = None) -> dict:
    settings = get_settings()
    context_text = "\n".join(context or [])
    if not settings.openai_api_key:
        draft = (
            "Observed evidence: demo telemetry shows RPC latency above threshold and "
            "recent wallet-risk signals.\n\n"
            f"AI hypothesis: based on the question, '{prompt}', provider degradation "
            "is the most likely operational cause."
        )
    else:
        draft = (
            "Observed evidence: retrieved workspace context is available for model generation.\n\n"
            f"AI hypothesis: generate with {settings.openai_model} using {len(context_text)} context characters."
        )
    result = enforce_ai_safety_policy(prompt, draft)
    return {
        "content": result.content,
        "refused": result.refused,
        "model": settings.openai_model if settings.openai_api_key else "demo-safe-local",
        "sources": [{"title": "Demo incident telemetry", "snippet": item[:240]} for item in (context or [])],
    }
