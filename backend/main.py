
import logging
import sys
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware


logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
    handlers=[logging.StreamHandler(sys.stdout)],
)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan handler (replaces deprecated @app.on_event)."""
  
    logger.info("=== YouTube Course AI Assistant – Starting up ===")

  
    from config import validate_config, GEMINI_MODEL, FRONTEND_ORIGIN
    validate_config()
    logger.info("Config validated. Using model: %s", GEMINI_MODEL)
    logger.info("Allowed CORS origin: %s", FRONTEND_ORIGIN)

    
    from database import create_tables
    create_tables()
    logger.info("Database tables ready.")


    from services.rag_service import load_embeddings, get_total_chunks
    load_embeddings()
    logger.info("Embeddings loaded. Total chunks in memory: %d", get_total_chunks())

    logger.info("=== Startup complete. API ready. ===")

    yield 

    logger.info("=== Shutting down. ===")



app = FastAPI(
    title="YouTube Course AI Assistant API",
    description=(
        "Full-stack AI learning platform for the Sigma Web Development Course. "
        "Powered by BGE-M3 embeddings (Ollama) + Gemini 2.5 Flash."
    ),
    version="2.0.0",
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc",
)

from config import FRONTEND_ORIGIN

app.add_middleware(
    CORSMiddleware,
    allow_origins=[FRONTEND_ORIGIN],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


from routes.chat import router as chat_router
from routes.courses import router as courses_router
from routes.search import router as search_router
from routes.quiz import router as quiz_router
from routes.notes import router as notes_router
from routes.analytics import router as analytics_router
from routes.history import router as history_router

app.include_router(chat_router)
app.include_router(courses_router)
app.include_router(search_router)
app.include_router(quiz_router)
app.include_router(notes_router)
app.include_router(analytics_router)
app.include_router(history_router)



@app.get("/health", tags=["Health"])
def health_check():
   
    from services.embedding_service import check_ollama_health
    from services.rag_service import get_total_chunks
    from config import GEMINI_MODEL, GEMINI_API_KEY

    ollama_ok = check_ollama_health()
    gemini_ok = bool(GEMINI_API_KEY) 
    total_chunks = get_total_chunks()

    return {
        "status": "ok" if (ollama_ok and gemini_ok and total_chunks > 0) else "degraded",
        "ollama": "ok" if ollama_ok else "unreachable",
        "gemini": "configured" if gemini_ok else "missing_api_key",
        "embeddings_loaded": total_chunks > 0,
        "total_chunks": total_chunks,
        "model": GEMINI_MODEL,
    }


@app.get("/", tags=["Root"])
def root():
    """Root endpoint – returns API info."""
    return {
        "name": "YouTube Course AI Assistant API",
        "version": "2.0.0",
        "docs": "/docs",
        "health": "/health",
    }

