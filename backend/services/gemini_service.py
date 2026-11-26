

import time
import logging
from google import genai
from config import GEMINI_API_KEY, GEMINI_MODEL

logger = logging.getLogger(__name__)

# Initialize client once at module import
_client = genai.Client(api_key=GEMINI_API_KEY)


def generate_content(prompt: str, max_retries: int = 3) -> str:
   
    delay = 2  

    for attempt in range(1, max_retries + 1):
        t0 = time.perf_counter()
        try:
            response = _client.models.generate_content(
                model=GEMINI_MODEL,
                contents=prompt,
            )
            elapsed = (time.perf_counter() - t0) * 1000
            logger.debug("Gemini responded in %.0f ms (attempt %d)", elapsed, attempt)
            return response.text

        except Exception as exc:
            err_str = str(exc).lower()
            is_rate_limit = any(kw in err_str for kw in ["quota", "rate", "429", "resource"])

            if is_rate_limit and attempt < max_retries:
                logger.warning(
                    "Gemini rate limit hit (attempt %d/%d). Retrying in %ds …",
                    attempt, max_retries, delay,
                )
                time.sleep(delay)
                delay *= 2  
                continue

            logger.error("Gemini error (attempt %d/%d): %s", attempt, max_retries, exc)
            raise RuntimeError(
                f"Gemini API error after {attempt} attempt(s): {exc}"
            ) from exc

    raise RuntimeError("Gemini: exceeded maximum retries.")


def check_gemini_health() -> bool:
    """Return True if Gemini is reachable with a minimal test prompt."""
    try:
        result = generate_content("Reply with the single word: OK", max_retries=1)
        return bool(result)
    except Exception:
        return False

