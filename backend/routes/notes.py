

import logging
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from database import get_db
from schemas.schemas import NotesGenerateRequest, NotesResponse
from services.notes_service import generate_notes
from models.models import Note, AnalyticsEvent

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/notes", tags=["Notes"])


@router.post("/generate", response_model=NotesResponse)
def notes_generate(request: NotesGenerateRequest, db: Session = Depends(get_db)):


    if not request.force_regenerate:
        existing = (
            db.query(Note)
            .filter(Note.video_number == request.video_number, Note.mode == request.mode)
            .order_by(Note.created_at.desc())
            .first()
        )
        if existing:
            return NotesResponse.model_validate(existing)

   
    try:
        result = generate_notes(request.video_number, request.mode)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc))
    except ConnectionError as exc:
        raise HTTPException(status_code=503, detail=str(exc))
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc))
    except Exception as exc:
        logger.error("Notes generation error: %s", exc)
        raise HTTPException(status_code=500, detail=f"Notes generation failed: {exc}")

   
    note = Note(
        video_number=result["video_number"],
        video_title=result["video_title"],
        mode=result["mode"],
        content=result["content"],
    )
    db.add(note)

   
    event = AnalyticsEvent(
        event_type="notes",
        video_number=request.video_number,
    )
    db.add(event)
    db.commit()
    db.refresh(note)

    return NotesResponse.model_validate(note)


@router.get("", response_model=list[NotesResponse])
def list_notes(db: Session = Depends(get_db)):
    """List all saved notes, most recent first."""
    notes = db.query(Note).order_by(Note.created_at.desc()).all()
    return [NotesResponse.model_validate(n) for n in notes]


@router.get("/{note_id}", response_model=NotesResponse)
def get_note(note_id: int, db: Session = Depends(get_db)):
    """Get a specific note by ID."""
    note = db.query(Note).filter(Note.id == note_id).first()
    if not note:
        raise HTTPException(status_code=404, detail="Note not found.")
    return NotesResponse.model_validate(note)


@router.delete("/{note_id}")
def delete_note(note_id: int, db: Session = Depends(get_db)):
    """Delete a specific note."""
    note = db.query(Note).filter(Note.id == note_id).first()
    if not note:
        raise HTTPException(status_code=404, detail="Note not found.")
    db.delete(note)
    db.commit()
    return {"message": f"Note {note_id} deleted."}

