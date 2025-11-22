from pydantic_settings import BaseSettings
from functools import lru_cache
from typing import Optional

class Settings(BaseSettings):
    # OpenAI API Key
    OPENAI_API_KEY: str
    
    CHROMA_PERSIST_DIRECTORY: str = "./chroma_db"
    NODE_BACKEND_URL: str = "http://localhost:4000"
    ENVIRONMENT: str = "development"
    
    # LLM Settings (OpenAI)
    LLM_MODEL: str = "gpt-4"
    LLM_TEMPERATURE: float = 0.7
    MAX_TOKENS: int = 2000
    
    # Embedding Settings (OpenAI)
    EMBEDDING_MODEL: str = "text-embedding-3-small"  # or "text-embedding-3-large" or "text-embedding-ada-002"
    
    # Text Splitting
    CHUNK_SIZE: int = 800
    CHUNK_OVERLAP: int = 150
    
    # RAG Settings
    TOP_K_RESULTS: int = 5
    SIMILARITY_THRESHOLD: float = 0.5
    
    class Config:
        env_file = ".env"
        case_sensitive = True

@lru_cache()
def get_settings():
    return Settings()