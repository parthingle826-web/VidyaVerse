

from datetime import datetime, timezone
from sqlalchemy import (
    Column, Integer, String, Float, Text, DateTime,
    ForeignKey, Boolean, JSON
)
from sqlalchemy.orm import relationship
from database import Base


def utcnow():
    """Return current UTC time (timezone-aware)."""
    return datetime.now(timezone.utc)



class Conversation(Base):
    """A chat session / conversation thread."""
    __tablename__ = "conversations"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(500), nullable=False, default="New Conversation")
    created_at = Column(DateTime, default=utcnow, nullable=False)
    updated_at = Column(DateTime, default=utcnow, onupdate=utcnow, nullable=False)

   
    messages = relationship("Message", back_populates="conversation",
                            cascade="all, delete-orphan", order_by="Message.created_at")


class Message(Base):
 
    __tablename__ = "messages"

    id = Column(Integer, primary_key=True, index=True)
    conversation_id = Column(Integer, ForeignKey("conversations.id", ondelete="CASCADE"),
                             nullable=False, index=True)
    role = Column(String(10), nullable=False)       # "user" or "assistant"
    content = Column(Text, nullable=False)
    sources = Column(JSON, nullable=True)           # list of source dicts with chunk info
    created_at = Column(DateTime, default=utcnow, nullable=False)

    conversation = relationship("Conversation", back_populates="messages")



class QuizAttempt(Base):
    """Records a completed quiz attempt."""
    __tablename__ = "quiz_attempts"

    id = Column(Integer, primary_key=True, index=True)
    video_number = Column(String(10), nullable=False)  
    video_title = Column(String(500), nullable=True)
    topic = Column(String(300), nullable=True)          
    difficulty = Column(String(10), nullable=False)     
    num_questions = Column(Integer, nullable=False)
    score = Column(Integer, nullable=False)             
    total = Column(Integer, nullable=False)         
    percentage = Column(Float, nullable=False)
    questions = Column(JSON, nullable=False)           
    answers = Column(JSON, nullable=True)             
    created_at = Column(DateTime, default=utcnow, nullable=False)



class Note(Base):
    """AI-generated notes for a lecture."""
    __tablename__ = "notes"

    id = Column(Integer, primary_key=True, index=True)
    video_number = Column(String(10), nullable=False, index=True)
    video_title = Column(String(500), nullable=True)
    mode = Column(String(10), nullable=False, default="concise")  
    content = Column(Text, nullable=False)                        
    created_at = Column(DateTime, default=utcnow, nullable=False)
    updated_at = Column(DateTime, default=utcnow, onupdate=utcnow, nullable=False)



class AnalyticsEvent(Base):
    """Lightweight event log for learning analytics."""
    __tablename__ = "analytics_events"

    id = Column(Integer, primary_key=True, index=True)
    event_type = Column(String(50), nullable=False)   
    video_number = Column(String(10), nullable=True)
    topic = Column(String(300), nullable=True)
    created_at = Column(DateTime, default=utcnow, nullable=False)

