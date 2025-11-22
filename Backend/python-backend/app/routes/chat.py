from fastapi import APIRouter, HTTPException
from app.models.schemas import ChatMessage, ChatResponse
from app.services.rag_service import RAGService
from datetime import datetime
import requests
import uuid

router = APIRouter(prefix="/api/chat", tags=["Chat"])
rag_service = RAGService()

@router.post("/query", response_model=ChatResponse)
async def chat_query(
    message: ChatMessage,
    resume_id: str,
    jd_id: str
):
    """Ask questions about the resume using RAG"""
    try:
        # Generate session ID if not provided
        session_id = message.session_id or str(uuid.uuid4())
        
        # Query using RAG
        result = await rag_service.query_documents(
            resume_id,
            jd_id,
            message.question
        )
        
        # Prepare response
        response = ChatResponse(
            answer=result["answer"],
            sources=result["sources"],
            confidence=result["confidence"],
            session_id=session_id,
            timestamp=datetime.now()
        )
        
        # Save to MongoDB via Node.js backend
        try:
            from app.config import get_settings
            settings = get_settings()
            
            requests.post(
                f"{settings.NODE_BACKEND_URL}/api/chat/save",
                json={
                    "session_id": session_id,
                    "question": message.question,
                    "answer": result["answer"],
                    "confidence": result["confidence"],
                    "resume_id": resume_id,
                    "jd_id": jd_id,
                    "sources": result["sources"]
                },
                timeout=5
            )
        except Exception as e:
            # Don't fail if MongoDB save fails
            print(f"Warning: Could not save to MongoDB: {e}")
        
        return response
    
    except Exception as e:
        raise HTTPException(500, f"Error processing query: {str(e)}")

@router.get("/history/{session_id}")
async def get_chat_history(session_id: str):
    """Get chat history for a session"""
    try:
        from app.config import get_settings
        settings = get_settings()
        
        response = requests.get(
            f"{settings.NODE_BACKEND_URL}/api/chat/history/{session_id}",
            timeout=5
        )
        
        if response.status_code == 200:
            return response.json()
        else:
            raise HTTPException(500, "Error fetching chat history")
    
    except Exception as e:
        raise HTTPException(500, f"Error fetching history: {str(e)}")