
from __future__ import annotations
from typing import Optional, List, Any
from datetime import datetime
from pydantic import BaseModel, Field, ConfigDict


class SourceChunk(BaseModel):
    """A retrieved transcript chunk returned as a source reference."""
    chunk_id: int
    video_number: str
    video_title: str
    start: float
    end: float
    text: str
    similarity: float
    youtube_link: Optional[str] = None 

class ChatRequest(BaseModel):
    question: str = Field(..., min_length=1, max_length=2000,
                          description="User's question in English, Hindi, or Hinglish")
    conversation_id: Optional[int] = Field(None, description="Continue an existing conversation")
    top_k: Optional[int] = Field(None, ge=1, le=20, description="Override default top-K")


class ChatResponse(BaseModel):
    answer: str
    sources: List[SourceChunk]
    conversation_id: int
    message_id: int
    suggested_questions: List[str] = []




class CourseVideoInfo(BaseModel):
    number: str
    title: str
    duration_seconds: float
    duration_formatted: str
    chunk_count: int
    youtube_link: Optional[str] = None 


class CourseListResponse(BaseModel):
    course_name: str
    total_videos: int
    total_chunks: int
    total_duration_seconds: float
    total_duration_formatted: str
    videos: List[CourseVideoInfo]


class TranscriptChunk(BaseModel):
    start: float
    end: float
    text: str 


class VideoTranscriptResponse(BaseModel):
    number: str
    title: str
    duration_seconds: float
    total_chunks: int
    chunks: List[TranscriptChunk]
    page: int
    page_size: int
    total_pages: int



class SearchRequest(BaseModel):
    query: str = Field(..., min_length=1, max_length=1000)
    top_k: Optional[int] = Field(None, ge=1, le=30)
    threshold: Optional[float] = Field(None, ge=0.0, le=1.0)
    video_number: Optional[str] = Field(None, description="Filter by video number")


class SearchResult(BaseModel):
    chunk_id: int
    video_number: str
    video_title: str
    start: float
    end: float
    text: str
    similarity: float
    youtube_link: Optional[str] = None 


class SearchResponse(BaseModel):
    query: str
    results: List[SearchResult]
    total_results: int
    retrieval_time_ms: float


class QuizGenerateRequest(BaseModel):
    video_number: str = Field(..., description="Video number (1-20) or 'all'")
    topic: Optional[str] = Field(None, max_length=200, description="Optional topic focus")
    num_questions: int = Field(5, ge=1, le=20)
    difficulty: str = Field("Medium", pattern="^(Easy|Medium|Hard)$")


class QuizQuestion(BaseModel):
    id: int
    question: str
    options: List[str]            
    correct_answer: str          
    explanation: str


class QuizResponse(BaseModel):
    quiz_id: str                  
    video_number: str
    video_title: str
    topic: Optional[str]
    difficulty: str
    questions: List[QuizQuestion]


class QuizSubmitRequest(BaseModel):
    quiz_id: str
    video_number: str
    video_title: str
    topic: Optional[str] = None
    difficulty: str
    questions: List[QuizQuestion]
    answers: dict[str, str]      


class QuizResult(BaseModel):
    attempt_id: int
    score: int
    total: int
    percentage: float
    questions: List[QuizQuestion]
    answers: dict[str, str]
    correct_answers: dict[str, bool]


class QuizAttemptSummary(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    video_number: str
    video_title: Optional[str]
    topic: Optional[str]
    difficulty: str
    score: int
    total: int
    percentage: float
    created_at: datetime


class NotesGenerateRequest(BaseModel):
    video_number: str = Field(..., description="Video number 1-20")
    mode: str = Field("concise", pattern="^(concise|detailed)$")
    force_regenerate: bool = Field(False, description="Regenerate even if notes exist")


class NotesResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    video_number: str
    video_title: str
    mode: str
    content: str
    created_at: datetime
    updated_at: datetime


class DashboardStats(BaseModel):
    total_lectures: int
    total_chunks: int
    total_duration_formatted: str
    questions_asked: int
    quizzes_attempted: int
    average_quiz_score: float
    notes_generated: int
    recent_topics: List[str]
    quiz_scores_by_difficulty: dict[str, float]
    activity_by_video: List[dict]



class MessageOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    role: str
    content: str
    sources: Optional[List[Any]] = None
    created_at: datetime


class ConversationSummary(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    message_count: int
    created_at: datetime
    updated_at: datetime


class ConversationDetail(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    messages: List[MessageOut]
    created_at: datetime
    updated_at: datetime

class HealthResponse(BaseModel):
    status: str
    ollama: str
    gemini: str
    embeddings_loaded: bool
    total_chunks: int
    model: str

