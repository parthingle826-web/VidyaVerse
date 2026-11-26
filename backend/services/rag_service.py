

import time
import logging
import numpy as np
import joblib
import pandas as pd
from typing import Optional

from config import EMBEDDINGS_PATH, TOP_K, SIMILARITY_THRESHOLD, get_youtube_link
from services.embedding_service import embed_query

logger = logging.getLogger(__name__)


_df: Optional[pd.DataFrame] = None         
_matrix: Optional[np.ndarray] = None     


def load_embeddings() -> None:
  
    global _df, _matrix

    t0 = time.perf_counter()
    logger.info("Loading embedding database from %s …", EMBEDDINGS_PATH)

    _df = joblib.load(str(EMBEDDINGS_PATH))

   
    raw = np.vstack(_df["embedding"].values).astype(np.float32)

  
    norms = np.linalg.norm(raw, axis=1, keepdims=True)
    norms[norms == 0] = 1.0        
    _matrix = raw / norms

    elapsed = (time.perf_counter() - t0) * 1000
    logger.info(
        "Embedding DB loaded: %d chunks, %d dims, %.0f ms",
        len(_df), _matrix.shape[1], elapsed,
    )


def get_total_chunks() -> int:
    """Return total number of chunks loaded in memory."""
    return len(_df) if _df is not None else 0


def semantic_search(
    query: str,
    top_k: int = TOP_K,
    threshold: float = SIMILARITY_THRESHOLD,
    video_number: Optional[str] = None,
) -> tuple[list[dict], float, float]:
    """
    Perform semantic search against the embedding matrix.

    Args:
        query: User query string.
        top_k: Maximum number of results to return.
        threshold: Minimum cosine similarity score (0–1).
        video_number: Optional video number to restrict search scope.

    Returns:
        (results, embed_ms, search_ms) where results is a list of chunk dicts.
    """
    if _df is None or _matrix is None:
        raise RuntimeError("Embedding database is not loaded. Call load_embeddings() first.")

  
    t_embed = time.perf_counter()
    q_vec = embed_query(query)    
    embed_ms = (time.perf_counter() - t_embed) * 1000

  
    t_search = time.perf_counter()
    if video_number and video_number != "all":
        mask = _df["number"].astype(str) == str(video_number)
        sub_matrix = _matrix[mask]
        sub_df = _df[mask].reset_index(drop=True)
    else:
        sub_matrix = _matrix
        sub_df = _df

    if len(sub_df) == 0:
        return [], embed_ms, 0.0

 
    scores = sub_matrix @ q_vec     


    valid = scores >= threshold
    if not valid.any():
        return [], embed_ms, (time.perf_counter() - t_search) * 1000

 
    valid_scores = scores[valid]
    valid_df = sub_df[valid].reset_index(drop=True)

    top_indices = np.argsort(valid_scores)[::-1][:top_k]

    results = []
    for idx in top_indices:
        row = valid_df.iloc[idx]
        sim = float(valid_scores[idx])
        num = str(row["number"])
        start = float(row["start"])
        results.append({
            "chunk_id": int(row["chunk_id"]),
            "video_number": num,
            "video_title": str(row["title"]),
            "start": start,
            "end": float(row["end"]),
            "text": str(row["text"]).strip(),
            "similarity": round(sim, 4),
            "youtube_link": get_youtube_link(num, start),
        })

    search_ms = (time.perf_counter() - t_search) * 1000
    logger.debug(
        "Search: query=%r, top_k=%d, found=%d, embed=%.1f ms, search=%.1f ms",
        query[:60], top_k, len(results), embed_ms, search_ms,
    )
    return results, embed_ms, search_ms


def get_all_videos_info() -> list[dict]:
    """
    Return metadata for every unique video in the embedding DB.
    Computes duration from max(end) per video group.
    """
    if _df is None:
        return []

    from config import VIDEO_ID_MAP, get_youtube_link

    rows = []
    for num, grp in _df.groupby("number"):
        num_str = str(num)
        title = str(grp.iloc[0]["title"])
        duration = float(grp["end"].max())
        m, s = divmod(int(duration), 60)
        h, m = divmod(m, 60)
        fmt = f"{h}h {m}m {s}s" if h else f"{m}m {s}s"
        rows.append({
            "number": num_str,
            "title": title,
            "duration_seconds": duration,
            "duration_formatted": fmt,
            "chunk_count": len(grp),
            "youtube_link": get_youtube_link(num_str, 0),
        })


    rows.sort(key=lambda r: int(r["number"]))
    return rows


def get_video_transcript(video_number: str, page: int = 1, page_size: int = 50) -> dict:
    """
    Return paginated transcript chunks for a specific video.
    """
    if _df is None:
        return {}

    mask = _df["number"].astype(str) == str(video_number)
    sub = _df[mask].sort_values("start").reset_index(drop=True)

    if sub.empty:
        return {}

    title = str(sub.iloc[0]["title"])
    duration = float(sub["end"].max())
    total_chunks = len(sub)
    total_pages = max(1, (total_chunks + page_size - 1) // page_size)
    page = max(1, min(page, total_pages))

    start_idx = (page - 1) * page_size
    end_idx = start_idx + page_size
    page_df = sub.iloc[start_idx:end_idx]

    chunks = []
    for _, row in page_df.iterrows():
        st = float(row["start"])
        chunks.append({
            "start": st,
            "end": float(row["end"]),
            "text": str(row["text"]).strip(),
            "youtube_link": get_youtube_link(video_number, st),
        })

    return {
        "number": video_number,
        "title": title,
        "duration_seconds": duration,
        "total_chunks": total_chunks,
        "chunks": chunks,
        "page": page,
        "page_size": page_size,
        "total_pages": total_pages,
    }

