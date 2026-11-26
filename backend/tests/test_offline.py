
import sys
import os
import pytest

sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))


class TestConfig:
    def test_config_loads(self):
        from config import GEMINI_MODEL, OLLAMA_EMBED_MODEL, TOP_K, SIMILARITY_THRESHOLD
        assert GEMINI_MODEL == "gemini-2.5-flash"
        assert OLLAMA_EMBED_MODEL == "bge-m3"
        assert TOP_K > 0
        assert 0 < SIMILARITY_THRESHOLD < 1

    def test_youtube_link_generation(self):
        from config import get_youtube_link
        link = get_youtube_link("1", 100)
        assert link is not None
        assert "youtube.com" in link
        assert "t=100s" in link

    def test_youtube_id_validation(self):
        from config import is_valid_youtube_id
        assert is_valid_youtube_id("van-BkMOJHE") is True  
        assert is_valid_youtube_id("") is False            
        assert is_valid_youtube_id("short") is False        
        assert is_valid_youtube_id("toolongid123") is False 
        assert is_valid_youtube_id("invalid id!") is False  

    def test_youtube_link_fallback(self):
        from config import get_youtube_link
       
        link = get_youtube_link("99", 50)
        assert link is None

    def test_embeddings_path_exists(self):
        from config import EMBEDDINGS_PATH
        assert EMBEDDINGS_PATH.exists(), f"embeddings.joblib not found at {EMBEDDINGS_PATH}"

    def test_jsons_dir_exists(self):
        from config import JSONS_DIR
        assert JSONS_DIR.exists(), f"jsons/ directory not found at {JSONS_DIR}"


class TestDatabase:
    def test_db_creation(self, tmp_path, monkeypatch):
        """Test that DB tables are created successfully."""
       
        import config
        monkeypatch.setattr(config, "DB_PATH", tmp_path / "test.db")

        import importlib
        import database
        importlib.reload(database)

        from database import create_tables, engine
        create_tables()

       
        from sqlalchemy import inspect as sq_inspect
        inspector = sq_inspect(engine)
        tables = inspector.get_table_names()
        assert "conversations" in tables
        assert "messages" in tables
        assert "quiz_attempts" in tables
        assert "notes" in tables
        assert "analytics_events" in tables


class TestEmbeddingLoad:
    def test_embedding_data_loads(self):
        """Test that embeddings can be loaded from disk."""
        import joblib
        import numpy as np
        from config import EMBEDDINGS_PATH

        df = joblib.load(str(EMBEDDINGS_PATH))
        assert len(df) > 0
        assert "embedding" in df.columns
        assert "number" in df.columns
        assert "title" in df.columns
        assert "start" in df.columns
        assert "end" in df.columns
        assert "text" in df.columns

      
        emb = df.iloc[0]["embedding"]
        assert len(emb) == 1024, f"Expected 1024-dim embeddings, got {len(emb)}"

      
        assert df["number"].nunique() == 20

      
        assert len(df) == 7225, f"Expected 7225 chunks, got {len(df)}"
        print(f"\n[Embeddings] {len(df)} chunks, {len(emb)}-dim, {df['number'].nunique()} videos")

    def test_normalization(self):
        """Verify that normalization produces unit vectors."""
        import numpy as np
        import joblib
        from config import EMBEDDINGS_PATH

        df = joblib.load(str(EMBEDDINGS_PATH))
        raw = np.vstack(df["embedding"].values[:10]).astype(np.float32)  
        norms = np.linalg.norm(raw, axis=1)
        normalized = raw / norms[:, np.newaxis]
        unit_norms = np.linalg.norm(normalized, axis=1)
        assert np.allclose(unit_norms, 1.0, atol=1e-5)


class TestSchemas:
    def test_chat_request_validates(self):
        from schemas.schemas import ChatRequest
        req = ChatRequest(question="What is CSS?")
        assert req.question == "What is CSS?"

    def test_chat_request_empty_rejected(self):
        from pydantic import ValidationError
        from schemas.schemas import ChatRequest
        with pytest.raises(ValidationError):
            ChatRequest(question="")

    def test_search_request_validates(self):
        from schemas.schemas import SearchRequest
        req = SearchRequest(query="HTML forms", top_k=5, threshold=0.3)
        assert req.query == "HTML forms"
        assert req.top_k == 5

    def test_quiz_request_validates(self):
        from schemas.schemas import QuizGenerateRequest
        req = QuizGenerateRequest(video_number="14", num_questions=5, difficulty="Easy")
        assert req.video_number == "14"
        assert req.difficulty == "Easy"

    def test_quiz_difficulty_enum(self):
        from pydantic import ValidationError
        from schemas.schemas import QuizGenerateRequest
        with pytest.raises(ValidationError):
            QuizGenerateRequest(video_number="1", num_questions=3, difficulty="Invalid")

    def test_notes_request_validates(self):
        from schemas.schemas import NotesGenerateRequest
        req = NotesGenerateRequest(video_number="1", mode="concise")
        assert req.mode == "concise"


class TestRAGService:
    def test_load_embeddings(self):
        """Test loading embeddings into the RAG service."""
        from services.rag_service import load_embeddings, get_total_chunks, _df, _matrix
        load_embeddings()
        assert get_total_chunks() == 7225

    def test_get_videos_info(self):
        """Test extracting video metadata."""
        from services.rag_service import load_embeddings, get_all_videos_info
        load_embeddings()
        videos = get_all_videos_info()
        assert len(videos) == 20
     
        numbers = [int(v["number"]) for v in videos]
        assert numbers == sorted(numbers)
       
        for v in videos:
            assert "number" in v
            assert "title" in v
            assert "duration_seconds" in v
            assert "chunk_count" in v
        print(f"\n[Videos] {len(videos)} videos found")

    def test_get_video_transcript(self):
        """Test transcript retrieval."""
        from services.rag_service import load_embeddings, get_video_transcript
        load_embeddings()
        result = get_video_transcript("1", page=1, page_size=10)
        assert result["number"] == "1"
        assert len(result["chunks"]) == 10
        assert result["total_chunks"] > 0
        assert result["total_pages"] > 0

    def test_get_invalid_video_transcript(self):
        """Test that an invalid video number returns empty dict."""
        from services.rag_service import load_embeddings, get_video_transcript
        load_embeddings()
        result = get_video_transcript("99")
        assert result == {}

