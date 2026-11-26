# MANUAL_UI_CHECKLIST.md

**Last updated:** 2026-11-19 · **App URL:** http://localhost:5173

> This checklist is for YOU to verify in your own browser.
> Start the backend: `python -m uvicorn main:app --port 8000` (from `backend/`)
> Start the frontend: `npm run dev` (from `frontend/`)

---

## 🚀 Before You Start

- [ ] Backend responds: `curl http://localhost:8000/health` → `{"status":"ok",...}`
- [ ] Frontend loads at `http://localhost:5173` without blank screen
- [ ] No red errors in browser DevTools Console

---

## ✅ Task 1 — Settings Removed from Student UI

| Check | Expected |
|---|---|
| Open `http://localhost:5173/settings` | Redirected to `/` (Dashboard) |
| Open `http://localhost:5173/anythingelse` | Redirected to `/` (Dashboard) |
| Sidebar footer | Shows "Sigma Web Dev Course · 20 lectures · HTML & CSS" — NO Ollama status dot, NO Gemini status dot |
| Sidebar nav items | Dashboard, AI Course Chat, Semantic Search, Course Explorer, Quiz Generator, Smart Notes, Learning Analytics, Chat History — no Settings link |
| Developer tools: Network tab | No `/health` polling request on page load |

---

## ✅ Task 2 — YouTube Links

| Check | Expected |
|---|---|
| Course Explorer → click any video | Transcript panel opens |
| Transcript timestamps | Shown as red links if video ID is known |
| "Watch on YouTube" link | Appears on video card if ID is valid |
| SourceCard (Chat sources) | Shows "Watch" link in red when link exists; "No link" badge when missing |
| Broken link safety | App never shows an empty href=""; either real link or no link at all |

> ⚠️ **Action Required:** Open `backend/config.py` → find `VIDEO_ID_MAP` → verify each ID by visiting `https://youtube.com/watch?v=<ID>` in your browser. If an ID is wrong, set it to `""` (empty string) — the app will gracefully show "No link".

---

## ✅ Task 3 — UI/UX Improvements

### Sidebar

| Check | Expected |
|---|---|
| Logo icon | Purple rounded icon with graduation cap SVG (not emoji) |
| Active nav link | Purple-tinted background with border |
| Footer | Clean, minimal — just course name and lecture count |

### Chat Page (`/chat`)

| Check | Expected |
|---|---|
| Initial state | Welcome screen with emoji + 4 starter question chips |
| Starter chip click | Sends question immediately, chips disappear |
| User message | Right-aligned, purple bubble |
| AI response | Left-aligned, dark card, markdown rendered |
| Typing indicator | 3 animated purple dots |
| Copy button | Appears next to AI answer; clicking copies to clipboard |
| Sources toggle | "N sources" button collapses/expands source cards |
| Error state | Friendly message like "Could not reach server" — not raw HTTP error |
| Suggested follow-ups | Pill buttons appear below last AI answer |
| Clear button | Appears only when there are messages; clears everything |
| Input: Enter | Sends message |
| Input: Shift+Enter | Inserts newline |
| Long AI response | No horizontal scroll; wraps correctly |
| AI response with table | Table scrolls horizontally inside a wrapper |

### Courses Page (`/courses`)

| Check | Expected |
|---|---|
| Video list | Shows all 20 videos with #number badge + duration |
| Search bar | Filters list by title or number in real time |
| Click video card | Opens transcript panel on the right |
| Transcript timestamps | Monospace; red link if YouTube ID available |
| Pagination | Prev/Next buttons appear for multi-page transcripts |
| Close button (✕) | Collapses transcript panel |

### Dashboard (`/`)

| Check | Expected |
|---|---|
| Stat cards | 6 cards: Lectures, Chunks, Questions, Quizzes, Score, Notes |
| Cards link | Clicking relevant cards navigates to that page |
| Charts | Render if data exists (quiz taken, videos browsed) |
| Quick Actions | 4 buttons visible and clickable |

---

## ✅ Task 4 — Responsiveness

Test at each viewport using DevTools (F12 → Toggle Device Toolbar):

### Viewports to test

| Viewport | Label |
|---|---|
| 1920 × 1080 | Full HD desktop |
| 1440 × 900 | Standard laptop |
| 1366 × 768 | Common 13" laptop |
| 1280 × 720 | Small desktop |
| 768 × 1024 | iPad portrait |
| 390 × 844 | iPhone 14 Pro |
| 375 × 812 | iPhone SE |

### Checks for each viewport

| Check | Expected |
|---|---|
| No horizontal scrollbar | `document.scrollWidth === window.innerWidth` |
| Sidebar on mobile (< 768px) | Sidebar hidden; hamburger button (☰) visible top-left |
| Hamburger click | Sidebar slides in; backdrop appears |
| Backdrop click | Closes sidebar |
| Sidebar auto-close | Navigating to a page closes the mobile sidebar |
| Chat at 375px | Input bar at bottom, messages scroll, no overflow |
| Stats grid at 375px | Cards stack in single column |
| Cards | No text overflowing outside card boundaries |
| Page header at 375px | Title text readable; not clipped behind hamburger |

---

## ✅ Task 5 — All Pages Work

| Page | URL | Test |
|---|---|---|
| Dashboard | `/` | Loads stats, charts show if data exists |
| AI Chat | `/chat` | Send a question, get AI answer |
| Semantic Search | `/search` | Search for "CSS box model", get results |
| Course Explorer | `/courses` | List loads, click a video, see transcript |
| Quiz Generator | `/quiz` | Select video, generate quiz, submit answers |
| Smart Notes | `/notes` | Select video, generate notes (requires Ollama + Gemini) |
| Analytics | `/analytics` | Shows dashboard stats (requires some usage) |
| Chat History | `/history` | Lists past conversations (requires at least 1 chat) |
| Settings (removed) | `/settings` | Redirected to Dashboard ✅ |
| Unknown route | `/whatever` | Redirected to Dashboard ✅ |

---

## ✅ Task 6 — Backend Endpoints

> Run these in a terminal while the backend is running:

```powershell
# Health check
Invoke-RestMethod http://localhost:8000/health

# Courses list
Invoke-RestMethod http://localhost:8000/api/courses

# Transcript for video 1
Invoke-RestMethod "http://localhost:8000/api/courses/1/transcript?page=1&page_size=10"

# Semantic search
Invoke-RestMethod -Method POST http://localhost:8000/api/search `
  -ContentType "application/json" -Body '{"query":"CSS box model","top_k":3}'

# Analytics
Invoke-RestMethod http://localhost:8000/api/analytics/dashboard
```

---

## 🔧 Known Limitations

1. **YouTube IDs unverified**: The IDs in `VIDEO_ID_MAP` are properly formatted but not confirmed against the actual playlist. Verify manually via browser. See `VIDEO_ID_VALIDATION_REPORT.md`.
2. **Notes/Quiz require live Gemini API key + Ollama**: If those services are offline, those pages show a friendly error.
3. **Chunk size warning**: `npm run build` shows a chunk-too-large warning (non-critical); the app works correctly.
4. **oEmbed network check**: The validation script's online check requires internet — it always fails in the sandbox. Run it locally to verify IDs.
