

import sys
import os
import pytest

sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

from fastapi.testclient import TestClient



@pytest.fixture(scope="session")
def client():
    """Create a test client with embeddings loaded once for the session."""
    from main import app
    with TestClient(app) as c:
        yield c


class TestHealth:
    def test_root(self, client):
        resp = client.get("/")
        assert resp.status_code == 200
        data = resp.json()
        assert "name" in data
        assert "docs" in data

    def test_health(self, client):
        resp = client.get("/health")
        assert resp.status_code == 200
        data = resp.json()
        assert "status" in data
        assert data["embeddings_loaded"] is True
        assert data["total_chunks"] > 0
        print(f"\n[Health] status={data['status']}, chunks={data['total_chunks']}, "
              f"ollama={data['ollama']}, gemini={data['gemini']}")


class TestCourses:
    def test_list_courses(self, client):
        resp = client.get("/api/courses")
        assert resp.status_code == 200
        data = resp.json()
        assert data["total_videos"] == 20
        assert data["total_chunks"] > 0
        assert len(data["videos"]) == 20
        print(f"\n[Courses] {data['total_videos']} videos, "
              f"{data['total_chunks']} chunks, "
              f"duration={data['total_duration_formatted']}")

    def test_video_transcript(self, client):
        resp = client.get("/api/courses/1/transcript?page=1&page_size=10")
        assert resp.status_code == 200
        data = resp.json()
        assert data["number"] == "1"
        assert len(data["chunks"]) == 10
        assert data["total_chunks"] > 0
        print(f"\n[Transcript] Video 1: {data['title']}, "
              f"{data['total_chunks']} chunks, page {data['page']}/{data['total_pages']}")

    def test_invalid_video(self, client):
        resp = client.get("/api/courses/99/transcript")
        assert resp.status_code == 404


class TestSearch:
    def test_semantic_search(self, client):
        """Test that semantic search returns relevant results."""
        payload = {"query": "CSS selectors", "top_k": 5}
        resp = client.post("/api/search", json=payload)
        assert resp.status_code == 200
        data = resp.json()
        assert data["total_results"] > 0
        assert data["retrieval_time_ms"] > 0
      
        r = data["results"][0]
        assert "video_number" in r
        assert "similarity" in r
        assert "text" in r
        print(f"\n[Search] 'CSS selectors': {data['total_results']} results, "
              f"{data['retrieval_time_ms']:.1f}ms")

    def test_search_with_video_filter(self, client):
        """Test filtering search results to a single video."""
        payload = {"query": "HTML forms", "top_k": 5, "video_number": "7"}
        resp = client.post("/api/search", json=payload)
        assert resp.status_code == 200
        data = resp.json()
        for r in data["results"]:
            assert r["video_number"] == "7"

    def test_empty_query_rejected(self, client):
        resp = client.post("/api/search", json={"query": "  "})
        assert resp.status_code in (400, 422)

    def test_hindi_query(self, client):
        """Test that a Hinglish query still returns results."""
        payload = {"query": "HTML kya hai", "top_k": 3}
        resp = client.post("/api/search", json=payload)
        assert resp.status_code == 200
        data = resp.json()
        print(f"\n[Search] Hinglish 'HTML kya hai': {data['total_results']} results")


class TestChat:
    def test_basic_chat(self, client):
        """Test that chat returns an answer with sources."""
        payload = {"question": "What is the CSS box model?"}
        resp = client.post("/api/chat", json=payload, timeout=60)
        assert resp.status_code == 200
        data = resp.json()
        assert len(data["answer"]) > 50
        assert "conversation_id" in data
        assert "message_id" in data
        print(f"\n[Chat] answer_length={len(data['answer'])}, "
              f"sources={len(data['sources'])}, conv_id={data['conversation_id']}")
        return data["conversation_id"]

    def test_chat_with_sources(self, client):
        """Sources should reference valid video numbers."""
        payload = {"question": "How do I create a list in HTML?"}
        resp = client.post("/api/chat", json=payload, timeout=60)
        assert resp.status_code == 200
        data = resp.json()
        for src in data["sources"]:
            assert src["video_number"] in [str(i) for i in range(1, 21)]
            assert src["start"] >= 0
            assert 0 <= src["similarity"] <= 1

    def test_chat_continuation(self, client):
        """Follow-up questions should work in the same conversation."""
    
        r1 = client.post("/api/chat",
                         json={"question": "What is CSS?"}, timeout=60)
        assert r1.status_code == 200
        conv_id = r1.json()["conversation_id"]

        
        r2 = client.post("/api/chat",
                         json={"question": "What about selectors?",
                               "conversation_id": conv_id}, timeout=60)
        assert r2.status_code == 200
        assert r2.json()["conversation_id"] == conv_id
        print(f"\n[Chat continuation] conv_id={conv_id}")

    def test_unrelated_question_handled(self, client):
        """AI should politely redirect unrelated questions, not crash."""
        payload = {"question": "What is the weather today?"}
        resp = client.post("/api/chat", json=payload, timeout=60)
        assert resp.status_code == 200
      
        assert len(resp.json()["answer"]) > 10



class TestHistory:
    def test_list_conversations(self, client):
        resp = client.get("/api/history")
        assert resp.status_code == 200
        data = resp.json()
        assert isinstance(data, list)
        print(f"\n[History] {len(data)} conversations")

    def test_get_conversation(self, client):
       
        r = client.post("/api/chat",
                        json={"question": "What is SEO?"}, timeout=60)
        assert r.status_code == 200
        conv_id = r.json()["conversation_id"]

      
        r2 = client.get(f"/api/history/{conv_id}")
        assert r2.status_code == 200
        data = r2.json()
        assert data["id"] == conv_id
        assert len(data["messages"]) >= 2  

    def test_delete_conversation(self, client):
   
        r = client.post("/api/chat",
                        json={"question": "What is a paragraph tag?"}, timeout=60)
        conv_id = r.json()["conversation_id"]
        del_r = client.delete(f"/api/history/{conv_id}")
        assert del_r.status_code == 200
       
        get_r = client.get(f"/api/history/{conv_id}")
        assert get_r.status_code == 404



class TestAnalytics:
    def test_dashboard(self, client):
        resp = client.get("/api/analytics/dashboard")
        assert resp.status_code == 200
        data = resp.json()
        assert data["total_lectures"] == 20
        assert data["total_chunks"] > 0
        assert "questions_asked" in data
        assert "quizzes_attempted" in data
        print(f"\n[Analytics] lectures={data['total_lectures']}, "
              f"chunks={data['total_chunks']}, "
              f"questions_asked={data['questions_asked']}")


class TestQuiz:
    def test_quiz_generation(self, client):
        """Test quiz generation from a real video."""
        payload = {
            "video_number": "14",  
            "num_questions": 3,
            "difficulty": "Easy",
            "topic": "CSS basics"
        }
        resp = client.post("/api/quiz/generate", json=payload, timeout=90)
        assert resp.status_code == 200
        data = resp.json()
        assert "quiz_id" in data
        assert len(data["questions"]) > 0
        for q in data["questions"]:
            assert "question" in q
            assert len(q["options"]) == 4
            assert q["correct_answer"] in ["A", "B", "C", "D"]
        print(f"\n[Quiz] Generated {len(data['questions'])} questions, "
              f"quiz_id={data['quiz_id']}")
        return data

    def test_quiz_submit(self, client):
        """Test full quiz submission and scoring."""
     
        gen_resp = client.post("/api/quiz/generate", json={
            "video_number": "14",
            "num_questions": 2,
            "difficulty": "Easy",
        }, timeout=90)
        assert gen_resp.status_code == 200
        quiz_data = gen_resp.json()

     
        answers = {str(q["id"]): q["correct_answer"] for q in quiz_data["questions"]}
        submit_payload = {
            "quiz_id": quiz_data["quiz_id"],
            "video_number": quiz_data["video_number"],
            "video_title": quiz_data["video_title"],
            "topic": quiz_data.get("topic"),
            "difficulty": quiz_data["difficulty"],
            "questions": quiz_data["questions"],
            "answers": answers,
        }
        sub_resp = client.post("/api/quiz/submit", json=submit_payload)
        assert sub_resp.status_code == 200
        result = sub_resp.json()
        assert result["score"] == result["total"]  # All correct
        assert result["percentage"] == 100.0
        print(f"\n[Quiz Submit] score={result['score']}/{result['total']} "
              f"({result['percentage']}%)")

    def test_quiz_history(self, client):
        resp = client.get("/api/quiz/history")
        assert resp.status_code == 200
        assert isinstance(resp.json(), list)



class TestNotes:
    def test_notes_generation(self, client):
        """Test note generation for a video."""
        payload = {"video_number": "14", "mode": "concise", "force_regenerate": True}
        resp = client.post("/api/notes/generate", json=payload, timeout=90)
        assert resp.status_code == 200
        data = resp.json()
        assert len(data["content"]) > 100
        assert data["video_number"] == "14"
        assert data["mode"] == "concise"
        print(f"\n[Notes] video=14, length={len(data['content'])} chars")

    def test_notes_caching(self, client):
        """Second call with same video+mode should return cached notes (faster)."""
        payload = {"video_number": "14", "mode": "concise", "force_regenerate": False}
        resp = client.post("/api/notes/generate", json=payload, timeout=90)
        assert resp.status_code == 200

    def test_list_notes(self, client):
        resp = client.get("/api/notes")
        assert resp.status_code == 200
        assert isinstance(resp.json(), list)

