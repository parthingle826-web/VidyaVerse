
import logging
from fastapi import APIRouter, HTTPException, Query

from services.rag_service import get_all_videos_info, get_video_transcript, get_total_chunks
from schemas.schemas import CourseListResponse, CourseVideoInfo, VideoTranscriptResponse, TranscriptChunk
from config import COURSE_NAME, COURSE_DESCRIPTION

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/courses", tags=["Courses"])


@router.get("", response_model=CourseListResponse)
def list_courses():
  
    videos_info = get_all_videos_info()

    if not videos_info:
        raise HTTPException(status_code=503, detail="Embedding database not loaded.")

    total_duration = sum(v["duration_seconds"] for v in videos_info)
    total_chunks = get_total_chunks()


    h, rem = divmod(int(total_duration), 3600)
    m, s = divmod(rem, 60)
    total_fmt = f"{h}h {m}m" if h else f"{m}m {s}s"

    return CourseListResponse(
        course_name=COURSE_NAME,
        total_videos=len(videos_info),
        total_chunks=total_chunks,
        total_duration_seconds=total_duration,
        total_duration_formatted=total_fmt,
        videos=[CourseVideoInfo(**v) for v in videos_info],
    )


@router.get("/{video_number}/transcript", response_model=VideoTranscriptResponse)
def get_transcript(
    video_number: str,
    page: int = Query(1, ge=1),
    page_size: int = Query(50, ge=10, le=200),
):
  
    result = get_video_transcript(video_number, page=page, page_size=page_size)

    if not result:
        raise HTTPException(
            status_code=404,
            detail=f"Video {video_number} not found. Valid numbers are 1-20."
        )

    chunks = [TranscriptChunk(**c) for c in result["chunks"]]

    return VideoTranscriptResponse(
        number=result["number"],
        title=result["title"],
        duration_seconds=result["duration_seconds"],
        total_chunks=result["total_chunks"],
        chunks=chunks,
        page=result["page"],
        page_size=result["page_size"],
        total_pages=result["total_pages"],
    )

