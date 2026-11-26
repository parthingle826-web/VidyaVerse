

import logging
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from database import get_db
from schemas.schemas import ChatRequest, ChatResponse, SourceChunk
from services.rag_service import semantic_search
from services.gemini_service import generate_content
from models.models import Conversation, Message, AnalyticsEvent
from config import TOP_K, COURSE_NAME

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/chat", tags=["Chat"])


SUGGESTED_QUESTIONS = [
    "What is the difference between HTML and CSS?",
    "How do I create a form in HTML?",
    "What are semantic HTML tags?",
    "How does the CSS box model work?",
    "What is the difference between class and id in HTML?",
    "How do I add CSS to an HTML page?",
    "What are CSS selectors and how do they work?",
    "How do I create a table in HTML?",
]


@router.post("", response_model=ChatResponse)
def chat(request: ChatRequest, db: Session = Depends(get_db)):
    
    question = request.question.strip()
    if not question:
        raise HTTPException(status_code=400, detail="Question cannot be empty.")

    top_k = request.top_k or TOP_K


    try:
        chunks, embed_ms, search_ms = semantic_search(question, top_k=top_k)
    except ConnectionError as exc:
        raise HTTPException(status_code=503, detail=str(exc))
    except Exception as exc:
        logger.error("RAG search error: %s", exc)
        raise HTTPException(status_code=500, detail=f"Search error: {exc}")

    
    if request.conversation_id:
        conv = db.query(Conversation).filter(Conversation.id == request.conversation_id).first()
        if not conv:
            raise HTTPException(status_code=404, detail="Conversation not found.")
    else:
      
        title = question[:100] + ("…" if len(question) > 100 else "")
        conv = Conversation(title=title)
        db.add(conv)
        db.flush() 

    
    recent_msgs = (
        db.query(Message)
        .filter(Message.conversation_id == conv.id)
        .order_by(Message.created_at.desc())
        .limit(6)
        .all()
    )
    recent_msgs = list(reversed(recent_msgs))

    history_text = ""
    if recent_msgs:
        history_lines = []
        for msg in recent_msgs:
            role_label = "User" if msg.role == "user" else "Assistant"
            history_lines.append(f"{role_label}: {msg.content[:300]}")
        history_text = "\nPrevious conversation:\n" + "\n".join(history_lines) + "\n"

   
    if chunks:
        context_json = "\n".join(
            f"[Chunk {i+1}] Video {c['video_number']}: {c['video_title']} "
            f"({c['start']:.0f}s-{c['end']:.0f}s): {c['text']}"
            for i, c in enumerate(chunks)
        )
        context_section = f"""Here are the most relevant transcript excerpts from the course:

{context_json}"""
    else:
        context_section = "No relevant transcript chunks were found for this question."

    prompt = f"""You are a helpful AI teaching assistant for the {COURSE_NAME} by CodeWithHarry.
You help students understand web development concepts (HTML, CSS, JavaScript, etc.).
{history_text}
{context_section}

------------------------------------------------------------

Student Question: "{question}"

Instructions:
1. Answer the question using ONLY the information in the provided transcript chunks.
2. If the question is about a specific topic, mention which video(s) cover it and at what timestamps.
3. Format your answer clearly with bullet points or numbered steps where appropriate.
4. If you need to reference code, use inline code formatting.
5. Support answers in English, Hindi, or Hinglish based on how the question is asked.
6. If the retrieved chunks don't contain enough information, clearly say so — do NOT fabricate.
7. If the question is unrelated to this web development course, politely redirect the student.
8. Keep the answer concise but complete. Do NOT add unnecessary padding.
"""


    try:
        answer = generate_content(prompt)
    except ConnectionError as exc:
        raise HTTPException(status_code=503, detail=str(exc))
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc))
    except Exception as exc:
        logger.error("Gemini error: %s", exc)
        raise HTTPException(status_code=500, detail=f"AI generation error: {exc}")


    sources_data = [
        {
            "chunk_id": c["chunk_id"],
            "video_number": c["video_number"],
            "video_title": c["video_title"],
            "start": c["start"],
            "end": c["end"],
            "text": c["text"],
            "similarity": c["similarity"],
            "youtube_link": c["youtube_link"],
        }
        for c in chunks
    ]

    user_msg = Message(
        conversation_id=conv.id,
        role="user",
        content=question,
    )
    db.add(user_msg)
    db.flush()

    asst_msg = Message(
        conversation_id=conv.id,
        role="assistant",
        content=answer,
        sources=sources_data,
    )
    db.add(asst_msg)

  
    event = AnalyticsEvent(
        event_type="chat",
        topic=question[:200],
    )
    db.add(event)

    db.commit()
    db.refresh(asst_msg)
    db.refresh(conv)


    source_chunks = [SourceChunk(**s) for s in sources_data]

   
    q_start = (asst_msg.id % len(SUGGESTED_QUESTIONS))
    suggested = SUGGESTED_QUESTIONS[q_start:q_start + 3]

    logger.info(
        "Chat: conv=%d, chunks=%d, embed=%.0fms, search=%.0fms",
        conv.id, len(chunks), embed_ms, search_ms,
    )

    return ChatResponse(
        answer=answer,
        sources=source_chunks,
        conversation_id=conv.id,
        message_id=asst_msg.id,
        suggested_questions=suggested,
    )

