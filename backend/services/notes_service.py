

import logging
from typing import Optional

from services.rag_service import _df, semantic_search
from services.gemini_service import generate_content

logger = logging.getLogger(__name__)


def generate_notes(video_number: str, mode: str = "concise") -> dict:
  
    query = f"summary concepts explained important points video {video_number}"
    top_k = 30 if mode == "concise" else 50

    chunks, _, _ = semantic_search(query, top_k=top_k, threshold=0.05,
                                   video_number=video_number)

    if not chunks:
        raise ValueError(f"No transcript content found for video {video_number}.")

    video_title = chunks[0]["video_title"]

   
    sorted_chunks = sorted(chunks, key=lambda c: c["start"])
    context_text = "\n".join(
        f"[{c['start']:.0f}s] {c['text']}" for c in sorted_chunks
    )

  
    code_keywords = ["code", "tag", "css", "html", "selector", "property", "attribute",
                     "function", "script", "style", "class", "id", "element"]
    has_code = any(kw in context_text.lower() for kw in code_keywords)

    code_section = """
## Code Examples & Syntax
- List any important HTML tags, CSS properties, or code patterns mentioned
- Include syntax examples where relevant (use inline code formatting)
""" if has_code else ""

    detail_level = (
        "Be comprehensive: include all subtopics, details, and examples."
        if mode == "detailed"
        else "Be concise: focus on the most essential points only."
    )

    prompt = f"""You are a professional educational notes writer for a web development course.

Generate well-structured markdown notes for the lecture below.
Lecture: **{video_title}** (Video #{video_number})
Mode: {mode.upper()} — {detail_level}

Transcript excerpts (sorted by time):
{context_text}

Generate notes with EXACTLY this structure:

# {video_title}
> **Video #{video_number}** | Sigma Web Development Course

## Summary
(2-4 sentences summarizing what this video teaches)

## Key Concepts
- Bullet list of the most important concepts covered

## Detailed Notes
(Organized subsections based on the transcript content){code_section}

## Important Definitions
| Term | Definition |
|------|-----------|
| term | definition |

## Key Takeaways
1. Takeaway 1
2. Takeaway 2
3. Takeaway 3

## Revision Questions (FAQs)
**Q: Question one?**
A: Answer one.

**Q: Question two?**
A: Answer two.

RULES:
- Base everything ONLY on the transcript excerpts above.
- Do NOT invent information not in the transcript.
- Use markdown formatting throughout.
- Keep definitions practical and beginner-friendly.
"""

    content = generate_content(prompt)

    return {
        "video_number": video_number,
        "video_title": video_title,
        "mode": mode,
        "content": content,
    }

