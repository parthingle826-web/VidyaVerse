

import logging
from collections import Counter
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func

from database import get_db
from schemas.schemas import DashboardStats
from models.models import Message, QuizAttempt, Note, AnalyticsEvent
from services.rag_service import get_all_videos_info, get_total_chunks

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/analytics", tags=["Analytics"])


@router.get("/dashboard", response_model=DashboardStats)
def dashboard(db: Session = Depends(get_db)):
   

    videos_info = get_all_videos_info()
    total_chunks = get_total_chunks()
    total_duration = sum(v["duration_seconds"] for v in videos_info)
    h, rem = divmod(int(total_duration), 3600)
    m, _ = divmod(rem, 60)
    duration_fmt = f"{h}h {m}m"

   
    questions_asked = db.query(Message).filter(Message.role == "user").count()

    
    quizzes = db.query(QuizAttempt).all()
    quizzes_attempted = len(quizzes)
    avg_score = (
        round(sum(q.percentage for q in quizzes) / len(quizzes), 1)
        if quizzes else 0.0
    )

 
    diff_scores: dict[str, list[float]] = {}
    for q in quizzes:
        diff_scores.setdefault(q.difficulty, []).append(q.percentage)
    quiz_scores_by_difficulty = {
        d: round(sum(scores) / len(scores), 1)
        for d, scores in diff_scores.items()
    }

   
    notes_generated = db.query(Note).count()


    recent_events = (
        db.query(AnalyticsEvent.topic)
        .filter(AnalyticsEvent.topic.isnot(None))
        .order_by(AnalyticsEvent.created_at.desc())
        .limit(50)
        .all()
    )
    topic_counts = Counter(e[0] for e in recent_events if e[0])
    recent_topics = [t for t, _ in topic_counts.most_common(8)]


    video_events = (
        db.query(AnalyticsEvent.video_number, func.count(AnalyticsEvent.id))
        .filter(AnalyticsEvent.video_number.isnot(None))
        .group_by(AnalyticsEvent.video_number)
        .all()
    )
    video_map = {v["number"]: v["title"] for v in videos_info}
    activity_by_video = [
        {
            "video_number": num,
            "title": video_map.get(str(num), f"Video {num}"),
            "event_count": count,
        }
        for num, count in sorted(video_events, key=lambda x: -x[1])[:10]
    ]

    return DashboardStats(
        total_lectures=len(videos_info),
        total_chunks=total_chunks,
        total_duration_formatted=duration_fmt,
        questions_asked=questions_asked,
        quizzes_attempted=quizzes_attempted,
        average_quiz_score=avg_score,
        notes_generated=notes_generated,
        recent_topics=recent_topics,
        quiz_scores_by_difficulty=quiz_scores_by_difficulty,
        activity_by_video=activity_by_video,
    )

