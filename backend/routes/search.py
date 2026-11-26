

import logging
import time
from fastapi import APIRouter, HTTPException

from services.rag_service import semantic_search
from schemas.schemas import SearchRequest, SearchResponse, SearchResult
from models.models import AnalyticsEvent
from database import get_db
from fastapi import Depends
from sqlalchemy.orm import Session

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/search", tags=["Search"])


@router.post("", response_model=SearchResponse)
def search(request: SearchRequest, db: Session = Depends(get_db)):
    """
    Perform semantic search over all transcript chunks.

    - Embeds the query using BGE-M3 (Ollama).
    - Computes cosine similarity against pre-normalized embedding matrix.
    - Returns top-K results above the similarity threshold.
    - Optionally filtered by video_number.
    """
    query = request.query.strip()
    if not query:
        raise HTTPException(status_code=400, detail="Query cannot be empty.")

    from config import TOP_K, SIMILARITY_THRESHOLD
    top_k = request.top_k or TOP_K
    threshold = request.threshold if request.threshold is not None else SIMILARITY_THRESHOLD
    video_number = request.video_number

    t0 = time.perf_counter()
    try:
        results, embed_ms, search_ms = semantic_search(
            query,
            top_k=top_k,
            threshold=threshold,
            video_number=video_number,
        )
    except ConnectionError as exc:
        raise HTTPException(status_code=503, detail=str(exc))
    except Exception as exc:
        logger.error("Search error: %s", exc)
        raise HTTPException(status_code=500, detail=f"Search failed: {exc}")

    total_ms = (time.perf_counter() - t0) * 1000


    event = AnalyticsEvent(event_type="search", topic=query[:200],
                           video_number=video_number)
    db.add(event)
    db.commit()

    return SearchResponse(
        query=query,
        results=[SearchResult(**r) for r in results],
        total_results=len(results),
        retrieval_time_ms=round(total_ms, 1),
    )

