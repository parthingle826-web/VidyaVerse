
import logging
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from database import get_db
from schemas.schemas import (
    QuizGenerateRequest, QuizResponse, QuizQuestion,
    QuizSubmitRequest, QuizResult, QuizAttemptSummary,
)
from services.quiz_service import generate_quiz, get_active_quiz
from models.models import QuizAttempt, AnalyticsEvent

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/quiz", tags=["Quiz"])


@router.post("/generate", response_model=QuizResponse)
def quiz_generate(request: QuizGenerateRequest, db: Session = Depends(get_db)):
   
    try:
        quiz_data = generate_quiz(
            video_number=request.video_number,
            num_questions=request.num_questions,
            difficulty=request.difficulty,
            topic=request.topic or None,
        )
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc))
    except ConnectionError as exc:
        raise HTTPException(status_code=503, detail=str(exc))
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc))
    except Exception as exc:
        logger.error("Quiz generation error: %s", exc)
        raise HTTPException(status_code=500, detail=f"Quiz generation failed: {exc}")

  
    event = AnalyticsEvent(
        event_type="quiz",
        video_number=request.video_number,
        topic=request.topic,
    )
    db.add(event)
    db.commit()

    return QuizResponse(
        quiz_id=quiz_data["quiz_id"],
        video_number=quiz_data["video_number"],
        video_title=quiz_data["video_title"],
        topic=quiz_data.get("topic"),
        difficulty=quiz_data["difficulty"],
        questions=[QuizQuestion(**q) for q in quiz_data["questions"]],
    )


@router.post("/submit", response_model=QuizResult)
def quiz_submit(request: QuizSubmitRequest, db: Session = Depends(get_db)):
    """
    Submit answers for a quiz. Scores the attempt and persists it to SQLite.
    """
    questions = request.questions
    answers = request.answers

    if not questions:
        raise HTTPException(status_code=400, detail="No questions provided.")
    if not answers:
        raise HTTPException(status_code=400, detail="No answers submitted.")

   
    correct_answers: dict[str, bool] = {}
    score = 0

    for q in questions:
        q_id = str(q.id)
        user_ans = answers.get(q_id, "").strip().upper()
        is_correct = user_ans == q.correct_answer.strip().upper()
        correct_answers[q_id] = is_correct
        if is_correct:
            score += 1

    total = len(questions)
    percentage = round((score / total) * 100, 1) if total > 0 else 0.0

 
    attempt = QuizAttempt(
        video_number=request.video_number,
        video_title=request.video_title,
        topic=request.topic,
        difficulty=request.difficulty,
        num_questions=total,
        score=score,
        total=total,
        percentage=percentage,
        questions=[q.model_dump() for q in questions],
        answers=answers,
    )
    db.add(attempt)
    db.commit()
    db.refresh(attempt)

    return QuizResult(
        attempt_id=attempt.id,
        score=score,
        total=total,
        percentage=percentage,
        questions=questions,
        answers=answers,
        correct_answers=correct_answers,
    )


@router.get("/history", response_model=list[QuizAttemptSummary])
def quiz_history(limit: int = 20, db: Session = Depends(get_db)):
    """Return the most recent quiz attempts."""
    attempts = (
        db.query(QuizAttempt)
        .order_by(QuizAttempt.created_at.desc())
        .limit(limit)
        .all()
    )
    return [QuizAttemptSummary.model_validate(a) for a in attempts]


@router.get("/attempt/{attempt_id}", response_model=QuizResult)
def quiz_attempt_detail(attempt_id: int, db: Session = Depends(get_db)):
    """Return full details of a specific quiz attempt."""
    attempt = db.query(QuizAttempt).filter(QuizAttempt.id == attempt_id).first()
    if not attempt:
        raise HTTPException(status_code=404, detail="Quiz attempt not found.")

    questions = [QuizQuestion(**q) for q in attempt.questions]
    answers = attempt.answers or {}

    correct_answers = {}
    for q in questions:
        user_ans = answers.get(str(q.id), "").strip().upper()
        correct_answers[str(q.id)] = user_ans == q.correct_answer.strip().upper()

    return QuizResult(
        attempt_id=attempt.id,
        score=attempt.score,
        total=attempt.total,
        percentage=attempt.percentage,
        questions=questions,
        answers=answers,
        correct_answers=correct_answers,
    )

