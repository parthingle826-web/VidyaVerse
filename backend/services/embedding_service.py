

import time
import logging
import numpy as np
import requests
from config import OLLAMA_BASE_URL, OLLAMA_EMBED_MODEL, EMBED_BATCH_SIZE

logger = logging.getLogger(__name__)


def create_embedding(text_list: list[str], batch_size: int = EMBED_BATCH_SIZE) -> list[list[float]]:
   
    all_embeddings: list[list[float]] = []
    endpoint = f"{OLLAMA_BASE_URL}/api/embed"

    for i in range(0, len(text_list), batch_size):
        batch = text_list[i:i + batch_size]
        t0 = time.perf_counter()

        try:
            resp = requests.post(
                endpoint,
                json={"model": OLLAMA_EMBED_MODEL, "input": batch},
                timeout=120,
            )
            resp.raise_for_status()
        except requests.exceptions.ConnectionError as exc:
            raise ConnectionError(
                f"Cannot connect to Ollama at {OLLAMA_BASE_URL}. "
                "Is Ollama running? Start it with: ollama serve"
            ) from exc
        except requests.exceptions.Timeout as exc:
            raise TimeoutError(
                f"Ollama embedding request timed out after 120 s (batch {i // batch_size + 1})."
            ) from exc
        except requests.exceptions.HTTPError as exc:
            raise RuntimeError(f"Ollama HTTP error: {exc}") from exc

        data = resp.json()
        if "embeddings" not in data:
            raise RuntimeError(f"Unexpected Ollama response (no 'embeddings' key): {data}")

        embeddings = data["embeddings"]
        if len(embeddings) != len(batch):
            raise RuntimeError(
                f"Embedding count mismatch: expected {len(batch)}, got {len(embeddings)}"
            )

        all_embeddings.extend(embeddings)
        elapsed = (time.perf_counter() - t0) * 1000
        logger.debug(
            "Embedded %d/%d texts in %.1f ms",
            min(i + len(batch), len(text_list)),
            len(text_list),
            elapsed,
        )

    return all_embeddings


def embed_query(query: str) -> np.ndarray:
    
    t0 = time.perf_counter()
    embeddings = create_embedding([query], batch_size=1)
    vec = np.array(embeddings[0], dtype=np.float32)
    norm = np.linalg.norm(vec)
    if norm > 0:
        vec = vec / norm
    elapsed = (time.perf_counter() - t0) * 1000
    logger.debug("Query embedded in %.1f ms", elapsed)
    return vec


def check_ollama_health() -> bool:
    """Return True if Ollama is reachable and responding."""
    try:
        resp = requests.get(f"{OLLAMA_BASE_URL}/api/tags", timeout=5)
        return resp.status_code == 200
    except Exception:
        return False

