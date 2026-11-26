# Project Analysis: YouTube Course AI Assistant → Full-Stack AI Learning Platform

## 1. Existing Project Structure

```
D:\Data_Science_Project_CWH\
├── Videos/                  # 20 MP4 files (Sigma Web Dev Course, Tutorials #1-#20)
├── audios/                  # 20 MP3 files (extracted audio)
├── jsons/                   # 20 JSON transcript files (01.json ... 20.json)
├── unused/stt.py            # Unused STT script
├── __pycache__/
├── .env                     # GEMINI_API_KEY (DO NOT MODIFY)
├── .gitignore               # Ignores venv, .env, embeddings, pycache, etc.
├── embeddings.joblib        # Pandas DataFrame with 7225 chunks + BGE-M3 embeddings
├── embedded_chunks.pkl      # Same data as pickle
├── mp3_to_json.py           # Whisper transcription script
├── preprocess_json.py       # Embedding generation with Ollama BGE-M3
├── process_incoming.py      # CLI chatbot (main entry point)
├── prompt.txt               # Sample prompt (gitignored)
├── response.txt             # Sample response (gitignored)
├── video_to_mp3.py          # FFmpeg video-to-MP3 conversion
└── README.md                # Basic usage guide
```

## 2. Existing Data Analysis

### Embedding Database (`embeddings.joblib`)
- **Shape:** 7225 chunks × 7 columns
- **Columns:** `number`, `title`, `start`, `end`, `text`, `chunk_id`, `embedding`
- **Embedding dimensions:** 1024 (BGE-M3)
- **NO video_id column** — YouTube video IDs are not stored
- **20 unique videos** (numbers 1–20 as strings)

### Video Information
| # | Title | Duration | Chunks |
|---|-------|----------|--------|
| 1 | Installing VS Code & How Websites Work | 31.0 min | 756 |
| 2 | Your First HTML Website | 28.3 min | 761 |
| 3 | Basic Structure of an HTML Website | 10.8 min | 299 |
| 4 | Heading, Paragraphs and Links | 19.2 min | 495 |
| 5 | Image, Lists, and Tables in HTML | 18.3 min | 399 |
| 6 | SEO and Core Web Vitals in HTML | 12.9 min | 319 |
| 7 | Forms and input tags in HTML | 14.5 min | 313 |
| 8 | Inline & Block Elements in HTML | 10.8 min | 278 |
| 9 | Id & Classes in HTML | 10.6 min | 267 |
| 10 | Video, Audio & Media in HTML | 14.5 min | 334 |
| 11 | Semantic Tags in HTML | 10.4 min | 220 |
| 12 | Exercise 1 - Pure HTML Media Player | 3.8 min | 58 |
| 13 | Entities, Code tag and more on HTML | 9.1 min | 279 |
| 14 | Introduction to CSS | 9.2 min | 289 |
| 15 | Inline, Internal & External CSS | 10.7 min | 242 |
| 16 | Exercise 1 - Solution & Shoutouts | 6.9 min | 159 |
| 17 | CSS Selectors MasterClass | 14.0 min | 326 |
| 18 | CSS Box Model - Margin, Padding & Borders | 17.5 min | 454 |
| 19 | CSS Fonts, Text & Color Properties | 31.9 min | 873 |
| 20 | Exercise 2 - CSS Challenge | 3.9 min | 104 |

**Total:** ~308 minutes (5+ hours) of content

### JSON Transcript Structure
```json
{
  "chunks": [
    { "number": "1", "title": "...", "start": 0.0, "end": 3.5, "text": "..." }
  ],
  "text": "full transcript text"
}
```

### Pipeline
```
Videos (MP4) → video_to_mp3.py (FFmpeg) → audios (MP3)
→ mp3_to_json.py (Whisper base, hi→en translation) → jsons (JSON)
→ preprocess_json.py (Ollama BGE-M3 1024-dim) → embeddings.joblib + embedded_chunks.pkl
→ process_incoming.py (cosine similarity + Gemini 2.5 Flash) → CLI answer
```

## 3. Technology Stack

### Existing
- **Python 3.14.2** — main language
- **Whisper (base)** — Hindi→English transcription
- **Ollama BGE-M3** — 1024-dim text embeddings via HTTP API
- **Google Gemini 2.5 Flash** — via `google-genai` SDK
- **scikit-learn** — cosine_similarity
- **joblib/pandas/numpy** — data storage and processing
- **FastAPI 0.137.2 + Uvicorn 0.49.0** — already installed!
- **python-dotenv 1.2.4** — env variable loading
- **httpx 0.28.1** — HTTP client
- **pydantic 2.13.4** — data validation

### To Install
- **SQLAlchemy** — SQLite ORM
- **aiofiles** — async file I/O
- **pytest + pytest-asyncio** — testing

### Frontend (New)
- **React 18 + Vite** — via npm/pnpm
- **Node.js 24.13.0 + npm 11.6.2** — available

## 4. Critical Finding: Missing YouTube Video IDs

> **IMPORTANT:** No YouTube video IDs are stored anywhere in the project.
> 
> The video filenames contain no YouTube IDs either. The Sigma Web Dev Course is a public YouTube playlist by CodeWithHarry.
> 
> **Strategy:** Define a static mapping of video number → YouTube video ID in `config.py`. These can be populated from the known playlist or left as empty strings with graceful fallback (show timestamps without links).
> 
> **Fallback:** When video_id is empty string `""`, do not generate a YouTube link; display timestamps only.

## 5. Existing Features
- ✅ YouTube playlist → Audio pipeline
- ✅ Whisper transcription (Hindi→English)
- ✅ BGE-M3 embeddings (1024-dim, 7225 chunks)
- ✅ Cosine similarity search (top-K)
- ✅ Gemini 2.5 Flash answer generation
- ✅ CLI chatbot with continuous Q&A

## 6. Missing Features (To Build)
- ❌ FastAPI REST backend
- ❌ React frontend UI
- ❌ SQLite persistence (chat history, quiz attempts, notes)
- ❌ AI Quiz Generator
- ❌ Smart Notes generation
- ❌ Course Explorer
- ❌ Semantic Search page
- ❌ Learning Dashboard / Analytics
- ❌ Chat History view
- ❌ Conversation threading / follow-ups
- ❌ YouTube timestamp deep links
- ❌ Streaming/typing effect
- ❌ Suggested questions

## 7. Bugs / Issues Found
1. **`process_incoming.py`** uses `cosine_similarity` from sklearn on every query — should be replaced with numpy dot product on pre-normalized embeddings
2. **No video_id** — YouTube links cannot be generated without it
3. **`embeddings.joblib` and `embedded_chunks.pkl`** are both generated (redundant) — only `embeddings.joblib` is used
4. **Top-K hardcoded** to 3 — too few for good RAG context
5. **Model hardcoded** to `"gemini-2.5-flash"` — should be configurable
6. **No error handling** for Ollama being down
7. **No chunking strategy** — each Whisper segment (~2-3 sec) is a separate chunk; many chunks are very short
8. **No similarity threshold** — may return irrelevant chunks

## 8. Architecture Plan

```
backend/
├── main.py                  # FastAPI app, startup, CORS
├── config.py                # Settings, video ID mapping, constants
├── database.py              # SQLAlchemy SQLite setup
├── models/                  # SQLAlchemy ORM models
│   └── models.py
├── schemas/                 # Pydantic request/response schemas
│   └── schemas.py
├── routes/                  # API route handlers
│   ├── chat.py
│   ├── courses.py
│   ├── search.py
│   ├── quiz.py
│   ├── notes.py
│   ├── analytics.py
│   └── history.py
├── services/                # Business logic
│   ├── rag_service.py       # Load embeddings, cosine search
│   ├── embedding_service.py # Ollama BGE-M3 wrapper
│   ├── gemini_service.py    # Gemini API wrapper
│   ├── quiz_service.py      # Quiz generation
│   └── notes_service.py     # Notes generation
├── utils/
│   └── helpers.py
├── tests/
│   └── test_api.py
└── requirements.txt

frontend/
├── src/
│   ├── components/          # Reusable UI components
│   ├── pages/               # Route pages
│   ├── layouts/             # Layout wrappers
│   ├── services/            # API calls (axios/fetch)
│   ├── hooks/               # Custom React hooks
│   ├── context/             # React context (global state)
│   ├── styles/              # CSS files
│   ├── App.jsx
│   └── main.jsx
├── index.html
├── vite.config.js
└── package.json
```

## 9. Roadmap

| Step | Task | Status |
|------|------|--------|
| 1 | Analysis | ✅ Done |
| 2 | Architecture plan | ✅ Done |
| 3 | Backend: config, DB, services | 🔄 In Progress |
| 4 | Backend: FastAPI routes | 🔄 In Progress |
| 5 | Frontend: Vite + React setup | ⏳ Pending |
| 6 | Frontend: all pages | ⏳ Pending |
| 7 | Quiz/Notes/Search/Analytics | ⏳ Pending |
| 8 | Tests | ⏳ Pending |
| 9 | Documentation | ⏳ Pending |
| 10 | End-to-end verification | ⏳ Pending |
