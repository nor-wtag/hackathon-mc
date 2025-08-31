import os
from typing import List, Dict, Optional

# --- Chat provider: fake | openai
LLM_PROVIDER = os.getenv("LLM_PROVIDER", "fake").lower()
LLM_MODEL = os.getenv("LLM_MODEL", "gpt-4o-mini")
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")

# If chat provider fails (no key / quota), reply with "[]" so app uses local fallback.
CHAT_FALLBACK_TO_FAKE = os.getenv("CHAT_FALLBACK_TO_FAKE", "1") == "1"


def chat(messages: List[Dict[str, str]], model: Optional[str] = None, temperature: float = 0.2) -> str:
    """
    Returns assistant text. On failure (or in fake), returns "[]"
    so the caller can fall back to local canned questions safely.
    """
    model = model or LLM_MODEL

    if LLM_PROVIDER == "fake":
        return "[]"

    if LLM_PROVIDER == "openai":
        try:
            from openai import OpenAI
            client = OpenAI(api_key=OPENAI_API_KEY)
            resp = client.chat.completions.create(
                model=model,
                messages=messages,
                temperature=temperature,
            )
            return (resp.choices[0].message.content or "").strip()
        except Exception:
            if CHAT_FALLBACK_TO_FAKE:
                return "[]"
            raise

    # Unknown provider → behave like fake
    return "[]"