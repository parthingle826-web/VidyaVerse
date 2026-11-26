

import logging
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func

from database import get_db
from schemas.schemas import ConversationSummary, ConversationDetail, MessageOut
from models.models import Conversation, Message

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/history", tags=["History"])


@router.get("", response_model=list[ConversationSummary])
def list_conversations(limit: int = 50, db: Session = Depends(get_db)):
  
   
    msg_counts = (
        db.query(Message.conversation_id, func.count(Message.id).label("cnt"))
        .group_by(Message.conversation_id)
        .subquery()
    )

    convs = (
        db.query(Conversation, msg_counts.c.cnt)
        .outerjoin(msg_counts, Conversation.id == msg_counts.c.conversation_id)
        .order_by(Conversation.updated_at.desc())
        .limit(limit)
        .all()
    )

    return [
        ConversationSummary(
            id=conv.id,
            title=conv.title,
            message_count=cnt or 0,
            created_at=conv.created_at,
            updated_at=conv.updated_at,
        )
        for conv, cnt in convs
    ]


@router.get("/{conversation_id}", response_model=ConversationDetail)
def get_conversation(conversation_id: int, db: Session = Depends(get_db)):
    """Get a specific conversation with all its messages."""
    conv = db.query(Conversation).filter(Conversation.id == conversation_id).first()
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found.")

    return ConversationDetail(
        id=conv.id,
        title=conv.title,
        messages=[MessageOut.model_validate(m) for m in conv.messages],
        created_at=conv.created_at,
        updated_at=conv.updated_at,
    )


@router.delete("/{conversation_id}")
def delete_conversation(conversation_id: int, db: Session = Depends(get_db)):
    """Delete a conversation and all its messages (cascade)."""
    conv = db.query(Conversation).filter(Conversation.id == conversation_id).first()
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found.")
    db.delete(conv)
    db.commit()
    return {"message": f"Conversation {conversation_id} deleted."}


@router.patch("/{conversation_id}/title")
def update_conversation_title(
    conversation_id: int,
    body: dict,
    db: Session = Depends(get_db),
):
    """Update the title of a conversation."""
    conv = db.query(Conversation).filter(Conversation.id == conversation_id).first()
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found.")
    new_title = body.get("title", "").strip()
    if not new_title:
        raise HTTPException(status_code=400, detail="Title cannot be empty.")
    conv.title = new_title[:200]
    db.commit()
    return {"message": "Title updated.", "title": conv.title}

