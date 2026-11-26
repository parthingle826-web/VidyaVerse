# 📚 VidyaVerse – AI-Powered Learning Assistant

**Learn Smarter. Search Faster. Understand Better.**

VidyaVerse is an AI-powered educational platform designed to make learning easier, smarter, and more interactive. It transforms video course transcripts into searchable learning resources using semantic search, Retrieval-Augmented Generation (RAG), and Generative AI.

The platform currently focuses on the **Sigma Web Development Course by CodeWithHarry**, allowing learners to explore course content, search for specific concepts, and receive AI-generated answers based on lecture transcripts.

---

## 🚀 Key Features

- **AI-Powered Question Answering:** Ask questions about course topics and receive contextual answers using Gemini AI.
- **Semantic Search:** Find relevant lecture content based on meaning rather than exact keyword matches.
- **RAG-Based Learning:** Combines retrieved transcript information with AI-generated responses.
- **Course Explorer:** Browse available course videos and their learning content.
- **Timestamp-Based Navigation:** Navigate directly to relevant moments in YouTube lectures.
- **Transcript Processing:** Convert video transcripts into structured, searchable chunks.
- **Embedding Generation:** Generate vector embeddings using the BGE-M3 model through Ollama.
- **Learning Resources:** Access relevant lecture references to support understanding.

---

## 🛠️ Tech Stack

### Frontend
- React.js
- Vite
- JavaScript
- HTML5
- CSS3

### Backend
- Python
- FastAPI
- REST API

### Artificial Intelligence
- Google Gemini API – AI-powered response generation
- Ollama – Local embedding generation
- BGE-M3 – Text embedding model
- Retrieval-Augmented Generation (RAG)
- Semantic Search

### Database & Storage
- SQLite
- Joblib – Embedding storage
- JSON – Transcript data

### Development Tools
- Visual Studio Code
- Git & GitHub
- Postman / FastAPI Swagger UI
- YouTube

---

## 🏗️ Project Architecture

```text
VidyaVerse/
│
├── backend/
│   ├── main.py
│   ├── config.py
│   ├── requirements.txt
│   ├── routes/
│   ├── services/
│   ├── data/
│   └── learning.db
│
├── frontend/
│   ├── public/
│   ├── src/
│   ├── package.json
│   └── index.html
│
├── jsons/
│   ├── 01.json
│   ├── 02.json
│   └── ...
│
├── .env.example
├── .gitignore
├── embeddings.joblib
├── preprocess_json.py
├── process_incoming.py
├── mp3_to_json.py
├── video_to_mp3.py
├── README.md
└── TESTING_GUIDE.md
```

*Note: This is a representative structure. Actual files and folders may vary as the project evolves. Large original video/audio files and private environment files are excluded from GitHub.*

---

## ⚙️ Getting Started

Follow these steps to run VidyaVerse locally.

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/VidyaVerse.git
cd VidyaVerse
```

### 2. Backend Setup

Open a terminal:

```bash
cd backend
```

Create a virtual environment:

```bash
python -m venv venv
```

Activate it on Windows:

```powershell
venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

### 3. Configure Environment Variables

Create a `.env` file in the project root using `.env.example` as a reference.

Add your Gemini API key and required configuration:

```env
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=your_supported_gemini_model
```

Never upload your actual `.env` file or API keys to GitHub.

### 4. Start Ollama

Install Ollama and download the BGE-M3 model:

```bash
ollama pull bge-m3
```

Start the Ollama service:

```bash
ollama serve
```

Make sure the embedding service is accessible at:

```text
http://localhost:11434
```

### 5. Start the Backend

From the `backend` directory:

```bash
python -m uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

Backend API:

```text
http://127.0.0.1:8000
```

Swagger API documentation:

```text
http://127.0.0.1:8000/docs
```

### 6. Start the Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local application using the URL displayed by Vite, typically:

```text
http://localhost:5173
```

---

## 🧠 How VidyaVerse Works

VidyaVerse follows a Retrieval-Augmented Generation workflow.

```text
Course Videos
      |
      v
Transcript Extraction
      |
      v
Transcript Preprocessing
      |
      v
Text Chunking
      |
      v
BGE-M3 Embeddings
      |
      v
Semantic Search
      |
      v
Relevant Transcript Retrieval
      |
      v
Gemini AI Response Generation
      |
      v
Contextual Learning Answer
```

### Workflow Explanation

1. **Transcript Extraction:** Course video transcripts are extracted and stored as structured JSON files.
2. **Preprocessing:** Transcript data is cleaned and prepared for processing.
3. **Chunking:** Long transcripts are divided into smaller meaningful sections.
4. **Embedding Generation:** BGE-M3 converts transcript chunks into numerical vector representations.
5. **Semantic Retrieval:** When a learner asks a question, the system retrieves relevant transcript chunks.
6. **AI Response Generation:** Retrieved content is provided as context to Gemini AI.
7. **Learning Response:** The platform generates a contextual answer with relevant lecture references and timestamps.

---

## 🎓 Learning Source

The current learning content is based on:

**Sigma Web Development Course – CodeWithHarry**

[Watch the Course on YouTube](https://www.youtube.com/watch?v=tVzUXW6siu0&list=PLu0W_9lII9agq5TrH9XLIKQvv0iaF2X3w)

VidyaVerse is an independent educational project and is not officially affiliated with or endorsed by CodeWithHarry.

---

## 🔐 Environment Variables

The application uses environment variables for API configuration.

| Variable | Description |
|---|---|
| `GEMINI_API_KEY` | Google Gemini API key |
| `GEMINI_MODEL` | Gemini model used for response generation |
| `NASA_API_KEY` | Not required for the current VidyaVerse project |

Refer to `.env.example` for the actual configuration expected by your code.

---

## 🔮 Future Enhancements

- Support for multiple courses and playlists.
- Personalized learning recommendations.
- AI-generated quizzes and assessments.
- Automatic notes and summaries.
- Progress tracking and learning analytics.
- User authentication and personalized dashboards.
- Multilingual learning assistance.
- Voice-based question answering.
- Additional educational content sources.

---

## 🎯 Project Objective

The primary objective of VidyaVerse is to improve the online learning experience by combining Artificial Intelligence, Natural Language Processing, semantic search, and educational video content.

It aims to reduce the time learners spend searching through lengthy lectures and help them understand concepts more efficiently.

---

## 👨‍💻 Developer

**VidyaVerse – AI-Powered Learning Assistant**

Developed as a full-stack AI and Data Science project.

GitHub: [YOUR_GITHUB_PROFILE](https://github.com/YOUR_USERNAME)

---

## ⭐ Support

If you find VidyaVerse interesting or useful, consider giving this repository a ⭐ on GitHub.

**VidyaVerse – Your Knowledge, One Smart Search Away!**