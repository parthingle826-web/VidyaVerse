# TESTING_GUIDE.md

## Testing Guide — YouTube Course AI Assistant

### Prerequisites

| Component | Requirement |
|-----------|-------------|
| Python | 3.11+ (tested on 3.14.2) |
| Node.js | 18+ (tested on v24.13.0) |
| npm | 7+ (tested on v11.6.2) |
| Ollama | Running with `bge-m3` model pulled |
| Gemini API Key | In `.env` as `GEMINI_API_KEY` |

---

### 1. Environment Setup

```powershell
# 1. Ensure .env exists in project root with Gemini API key
# (do NOT commit .env to git)

# 2. Install Python backend dependencies
cd D:\Data_Science_Project_CWH\backend
pip install -r requirements.txt

# 3. Install frontend dependencies
cd D:\Data_Science_Project_CWH\frontend
npm install

# 4. Ensure Ollama is running and bge-m3 is available
ollama serve         # in a separate terminal
ollama pull bge-m3   # first time only
```

---

### 2. Running Servers

#### Backend (FastAPI)
```powershell
cd D:\Data_Science_Project_CWH\backend
python -m uvicorn main:app --host 0.0.0.0 --port 8000
```
Expect output:
```
Loading embedding database from ...embeddings.joblib …
Embedding DB loaded: 7225 chunks, 1024 dims, ~300 ms
=== Startup complete. API ready. ===
INFO:     Uvicorn running on http://0.0.0.0:8000
```

#### Frontend (Vite)
```powershell
cd D:\Data_Science_Project_CWH\frontend
npm run dev
```
Expect: `Local: http://localhost:5173/`

---

### 3. Running Offline Tests (no Ollama/Gemini required)

```powershell
cd D:\Data_Science_Project_CWH\backend
python -m pytest tests/test_offline.py -v
```

**Expected output:** 18 passed

Tests cover:
- Config loading and validation
- YouTube link generation (with and without video ID)
- SQLite database creation
- Embedding data integrity (7225 chunks, 1024-dim)
- Vector normalization
- Pydantic schema validation
- RAG service data loading

---

### 4. Running Full API Tests (requires Ollama + Gemini)

```powershell
cd D:\Data_Science_Project_CWH\backend
python -m pytest tests/test_api.py -v --tb=short -s
```

> Note: These tests take 2–5 minutes due to Gemini API calls.
> Quiz and notes tests make real Gemini API requests.

Test groups:
- `TestHealth` — / and /health endpoints
- `TestCourses` — /api/courses and transcript endpoints
- `TestSearch` — /api/search with various queries
- `TestChat` — /api/chat with real questions and conversation threads
- `TestHistory` — /api/history CRUD operations
- `TestAnalytics` — /api/analytics/dashboard
- `TestQuiz` — /api/quiz/generate and /submit and /history
- `TestNotes` — /api/notes/generate, caching, list, delete

---

### 5. API Test Examples (PowerShell curl)

```powershell
# Health check
Invoke-RestMethod -Uri "http://localhost:8000/health" -Method Get

# List courses
Invoke-RestMethod -Uri "http://localhost:8000/api/courses" -Method Get

# Semantic search
$body = '{"query": "CSS selectors", "top_k": 5}'
Invoke-RestMethod -Uri "http://localhost:8000/api/search" -Method Post -Body $body -ContentType "application/json"

# Chat
$body = '{"question": "What is the CSS box model?"}'
Invoke-RestMethod -Uri "http://localhost:8000/api/chat" -Method Post -Body $body -ContentType "application/json"

# Generate quiz
$body = '{"video_number": "14", "num_questions": 3, "difficulty": "Easy"}'
Invoke-RestMethod -Uri "http://localhost:8000/api/quiz/generate" -Method Post -Body $body -ContentType "application/json"

# Generate notes
$body = '{"video_number": "14", "mode": "concise"}'
Invoke-RestMethod -Uri "http://localhost:8000/api/notes/generate" -Method Post -Body $body -ContentType "application/json"

# Dashboard
Invoke-RestMethod -Uri "http://localhost:8000/api/analytics/dashboard" -Method Get

# Chat history
Invoke-RestMethod -Uri "http://localhost:8000/api/history" -Method Get
```

---

### 6. Frontend Build Test

```powershell
cd D:\Data_Science_Project_CWH\frontend
npm run build
```
Expected: `✓ built in ~1s` with no errors.

---

### 7. Expected API Responses

#### /health
```json
{
  "status": "ok",
  "ollama": "ok",
  "gemini": "configured",
  "embeddings_loaded": true,
  "total_chunks": 7225,
  "model": "gemini-2.5-flash"
}
```

#### /api/courses
```json
{
  "course_name": "Sigma Web Development Course",
  "total_videos": 20,
  "total_chunks": 7225,
  "total_duration_formatted": "5h 8m",
  "videos": [...]
}
```

#### /api/search (query: "CSS selectors")
```json
{
  "query": "CSS selectors",
  "total_results": 5,
  "retrieval_time_ms": 450.3,
  "results": [
    {
      "chunk_id": 4521,
      "video_number": "17",
      "video_title": "CSS Selectors MasterClass",
      "start": 120.5,
      "end": 123.0,
      "text": " ...",
      "similarity": 0.8234,
      "youtube_link": "https://www.youtube.com/watch?v=...&t=120s"
    }
  ]
}
```

---

### 8. Troubleshooting

| Problem | Solution |
|---------|---------|
| `GEMINI_API_KEY is missing` | Add key to `.env` at project root |
| `Cannot connect to Ollama` | Run `ollama serve` in a separate terminal |
| `Embeddings file not found` | Run `python preprocess_json.py` from project root |
| `502/503 from frontend` | Backend is not running; start with uvicorn |
| Quiz generation timeout | Gemini can be slow; retry or use fewer questions |
| Notes generation timeout | Same as quiz; try concise mode first |
| `ModuleNotFoundError` | Run `pip install -r requirements.txt` from `backend/` |

---

### 9. Known Limitations

1. **YouTube Video IDs** — The IDs in `config.py` are sourced from the known Sigma Web Dev playlist and may not be 100% accurate for every video. If a link is wrong, set `VIDEO_ID_MAP[number] = ""` and timestamps will display without links.

2. **Ollama required at startup** — The backend loads embeddings from a joblib file (not Ollama), so startup works without Ollama. Ollama is only needed for query embedding (search/chat calls).

3. **Gemini rate limits** — The free tier has request limits. If you hit a quota error, the app retries 3 times with exponential backoff. If it still fails, wait a minute and retry.

4. **Quiz quality depends on transcript quality** — The Whisper transcription (Hindi→English) is imperfect; some quiz questions may reference slightly garbled text.

5. **No authentication** — Single local learner profile; no multi-user support.

6. **SQLite concurrency** — SQLite is used with `check_same_thread=False`; it's suitable for single-user local use, not for production multi-user deployments.

