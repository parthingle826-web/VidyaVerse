

import json
import logging
import re
import uuid
from typing import Optional

from services.rag_service import semantic_search
from services.gemini_service import generate_content
from config import GEMINI_MODEL

logger = logging.getLogger(__name__)


_active_quizzes: dict[str, dict] = {}


def generate_quiz(
    video_number: str,
    num_questions: int,
    difficulty: str,
    topic: Optional[str] = None,
) -> dict:
    """
    Generate MCQ quiz questions from transcript content via Gemini.

    Strategy:
    1. Build a broad search query to retrieve relevant chunks from the video.
    2. Send the chunks + generation instructions to Gemini requesting JSON output.
    3. Parse and validate the JSON; fall back gracefully on parse errors.

    Returns:
        dict with keys: quiz_id, video_number, video_title, topic, difficulty, questions
    """
   
    if topic:
        query = topic
    else:
      
        query = f"important concepts explained in video {video_number} web development"

    
    top_k = min(20, num_questions * 4)
    chunks, _, _ = semantic_search(query, top_k=top_k, threshold=0.1,
                                   video_number=video_number if video_number != "all" else None)

    if not chunks:
        raise ValueError(
            f"No transcript content found for video {video_number}. "
            "Cannot generate quiz without source material."
        )

    video_title = chunks[0]["video_title"]

    
    context_text = "\n\n".join(
        f"[Video {c['video_number']}: {c['video_title']} | {c['start']:.0f}s-{c['end']:.0f}s]\n{c['text']}"
        for c in chunks
    )

    topic_instruction = f" Focus specifically on the topic: **{topic}**." if topic else ""
    difficulty_desc = {
        "Easy": "simple recall and basic understanding",
        "Medium": "application and comprehension of concepts",
        "Hard": "analysis, edge cases, and deeper understanding",
    }.get(difficulty, "application and comprehension")

    prompt = f"""You are a quiz generator for a web development course (Sigma Web Development Course by CodeWithHarry).

Generate exactly {num_questions} multiple-choice questions based ONLY on the transcript excerpts below.{topic_instruction}

Difficulty level: {difficulty} ({difficulty_desc})

Transcript content:
{context_text}

STRICT RULES:
- Base questions ONLY on the provided transcript content. Never invent facts.
- Each question must have exactly 4 options labeled A, B, C, D.
- One and only one option must be correct.
- Provide a clear explanation for the correct answer.
- Questions must be relevant to web development (HTML, CSS, etc.).
- Do NOT use markdown in option text.

Return ONLY valid JSON in this exact format (no markdown code blocks, no extra text):
{{
  "questions": [
    {{
      "id": 1,
      "question": "Question text here?",
      "options": ["A) Option one", "B) Option two", "C) Option three", "D) Option four"],
      "correct_answer": "A",
      "explanation": "Explanation of why A is correct."
    }}
  ]
}}"""

   
    raw = generate_content(prompt)

   
    questions = _parse_quiz_json(raw, num_questions)

   
    quiz_id = str(uuid.uuid4())
    quiz_data = {
        "quiz_id": quiz_id,
        "video_number": video_number,
        "video_title": video_title,
        "topic": topic,
        "difficulty": difficulty,
        "questions": questions,
    }
    _active_quizzes[quiz_id] = quiz_data

    return quiz_data


def _parse_quiz_json(raw: str, expected_count: int) -> list[dict]:
    """
    Parse Gemini's JSON response for quiz questions.
    Strips markdown code fences, extracts JSON, and validates structure.
    """
   
    cleaned = re.sub(r"```(?:json)?\s*", "", raw, flags=re.IGNORECASE).strip()
    cleaned = cleaned.replace("```", "").strip()

    try:
        data = json.loads(cleaned)
    except json.JSONDecodeError:
      
        match = re.search(r'\{.*"questions".*\}', cleaned, re.DOTALL)
        if match:
            data = json.loads(match.group())
        else:
            logger.error("Could not parse Gemini quiz JSON. Raw: %s", raw[:500])
            raise ValueError("Gemini returned malformed JSON for quiz generation. Try again.")

    questions = data.get("questions", [])
    if not questions:
        raise ValueError("Gemini returned no quiz questions. Try a different topic or video.")

 
    validated = []
    for i, q in enumerate(questions[:expected_count]):
        if not all(k in q for k in ("question", "options", "correct_answer", "explanation")):
            logger.warning("Question %d missing required fields, skipping.", i + 1)
            continue
        if len(q["options"]) != 4:
            logger.warning("Question %d does not have 4 options, skipping.", i + 1)
            continue
        validated.append({
            "id": i + 1,
            "question": str(q["question"]),
            "options": [str(o) for o in q["options"]],
            "correct_answer": str(q["correct_answer"]).strip().upper()[0],
            "explanation": str(q["explanation"]),
        })

    if not validated:
        raise ValueError("All generated questions were invalid. Try a different topic.")

    return validated


def get_active_quiz(quiz_id: str) -> Optional[dict]:
  
    return _active_quizzes.get(quiz_id)


def clear_quiz(quiz_id: str) -> None:
    
    _active_quizzes.pop(quiz_id, None)

