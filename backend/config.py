
import os
import re
from pathlib import Path
from dotenv import load_dotenv


ROOT_DIR = Path(__file__).parent.parent
BACKEND_DIR = Path(__file__).parent
JSONS_DIR = ROOT_DIR / "jsons"
EMBEDDINGS_PATH = ROOT_DIR / "embeddings.joblib"
DB_PATH = BACKEND_DIR / "learning.db"


load_dotenv(ROOT_DIR / ".env")


GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "")

GEMINI_MODEL: str = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")
OLLAMA_EMBED_MODEL: str = os.getenv("OLLAMA_EMBED_MODEL", "bge-m3")
OLLAMA_BASE_URL: str = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434")

TOP_K: int = int(os.getenv("TOP_K", "5"))
SIMILARITY_THRESHOLD: float = float(os.getenv("SIMILARITY_THRESHOLD", "0.3"))
EMBED_BATCH_SIZE: int = int(os.getenv("EMBED_BATCH_SIZE", "8"))

FRONTEND_ORIGIN: str = os.getenv("FRONTEND_ORIGIN", "http://localhost:5173")

COURSE_NAME: str = "Sigma Web Development Course"
COURSE_DESCRIPTION: str = (
    "A comprehensive web development course by CodeWithHarry covering "
    "HTML, CSS, and more â€” 20 tutorial videos."
)


_YT_ID_RE = re.compile(r'^[A-Za-z0-9_-]{11}$')


def is_valid_youtube_id(video_id: str) -> bool:
    """Return True only if video_id matches the YouTube ID format (11 chars)."""
    return bool(_YT_ID_RE.match(video_id)) if video_id else False



VIDEO_ID_MAP: dict[str, str] = {
    "1":  "tVzUXW6siu0",
    "2":  "kJEsTjH5mVg",
    "3":  "BGeDBfCIqas",
    "4":  "nXba2-mgn1k",
    "5":"1BsVhumGlNc",
    "6":  "CyRlWlaJnTY",
    "7":  "tLBlhp0SA_0",
    "8":  "vnnlUCLfn6I",
    "9":  "vlAWzsGd-Yk",
    "10": "XZwBNDGuWGU",
    "11": "fhoDRB53DwY",
    "12": "cvsbHZcDx8w",
    "13": "cvsbHZcDx8w",
    "14":"1dkfuga2_Ps",
    "15": "XwZpYIyCEA",
    "16": "anGMeDGvZhw",
    "17":"1cEG1T8beO4",
    "18": "Xrxd6cEajhM",
    "19": "aFicd4-YTfo",
    "20":"4aBolpJoutw",
}


def get_youtube_link(video_number: str, start_seconds: float) -> str | None:
    """
    Return a YouTube deep-link to the given video at the given timestamp.

    Returns None (not an empty string) when the video ID is unknown or
    invalid â€” callers must handle None gracefully so the UI can show a
    friendly fallback instead of a broken link.
    """
    video_id = VIDEO_ID_MAP.get(str(video_number), "")
    if not is_valid_youtube_id(video_id):
        return None
    t = int(start_seconds)
    return f"https://www.youtube.com/watch?v={video_id}&t={t}s"


def validate_config() -> None:
    """
    Called at application startup to ensure required env vars are present.
    Raises ValueError with a helpful message (without printing the key).
    """
    if not GEMINI_API_KEY:
        raise ValueError(
            "GEMINI_API_KEY is missing or empty. "
            "Please add it to your .env file at the project root.\n"
            "Example: GEMINI_API_KEY=your_key_here"
        )
    if not EMBEDDINGS_PATH.exists():
        raise FileNotFoundError(
            f"Embeddings file not found: {EMBEDDINGS_PATH}\n"
            "Run preprocess_json.py from the project root first."
        )



