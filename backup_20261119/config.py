

import os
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
    "HTML, CSS, and more – 20 tutorial videos."
)


VIDEO_ID_MAP: dict[str, str] = {
    "1": "tVzUXW6siu0",  
    "2":  "kJEsTjH5mVg",  
    "3":  "FmBMFJEGjhs",  
    "4":  "5bEsilMDMuI",  
    "5":  "GgkYMKjkYVE",  
    "6":  "7jOEz-UYDwU",  
    "7":  "CJVF1JDWL8I",   
    "8":  "1Ht73Xt5hpY",  
    "9":  "GF9rrBVKqnM",  
    "10": "Fqv-aaJy3Rg",  
    "11": "JsgaRSV1-Oo",  
    "12": "FGAIBzILJbo",  
    "13": "5KQnrPXeVqI",  
    "14": "OEV8gMkCHXQ",   
    "15": "W0xeOVjNxQE",   
    "16": "dLSZQnPgwEw",  
    "17": "EkB9VgFovP8",   
    "18": "4ZPxi-vjNoc", 
    "19": "5RjvJ4B6Vgk",   
    "20": "K5-p5lxOCKo",   
}



def get_youtube_link(video_number: str, start_seconds: float) -> str:
    """
    Returns a direct YouTube link to the video at the given timestamp.
    Returns an empty string if the video ID is unknown.
    """
    video_id = VIDEO_ID_MAP.get(str(video_number), "")

    if not video_id:
        return ""

    t = max(0, int(start_seconds))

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

