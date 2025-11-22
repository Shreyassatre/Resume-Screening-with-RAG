from fastapi import APIRouter, UploadFile, File, HTTPException
from app.models.schemas import UploadResponse
from app.utils.parsers import DocumentParser
from app.services.rag_service import RAGService
import uuid
import os
from pathlib import Path

router = APIRouter(prefix="/api/upload", tags=["Upload"])
rag_service = RAGService()

UPLOAD_DIR = Path("./uploads")
UPLOAD_DIR.mkdir(exist_ok=True)

@router.post("/resume", response_model=UploadResponse)
async def upload_resume(file: UploadFile = File(...)):
    """Upload and process resume"""
    try:
        # Validate file type
        file_ext = file.filename.split(".")[-1].lower()
        if file_ext not in ["pdf", "txt", "docx"]:
            raise HTTPException(400, "Unsupported file type")
        
        # Generate unique ID
        doc_id = str(uuid.uuid4())
        file_path = UPLOAD_DIR / f"{doc_id}.{file_ext}"
        
        # Save file
        content = await file.read()
        with open(file_path, "wb") as f:
            f.write(content)
        
        # Parse document
        text = DocumentParser.parse_document(str(file_path), file_ext)
        cleaned_text = DocumentParser.clean_text(text)
        
        # Create vector store
        rag_service.create_vector_store(
            doc_id,
            cleaned_text,
            metadata={"type": "resume", "filename": file.filename}
        )
        
        return UploadResponse(
            document_id=doc_id,
            filename=file.filename,
            file_type=file_ext,
            status="success",
            message="Resume uploaded and processed successfully"
        )
    
    except Exception as e:
        raise HTTPException(500, f"Error processing resume: {str(e)}")

@router.post("/job-description", response_model=UploadResponse)
async def upload_job_description(file: UploadFile = File(...)):
    """Upload and process job description"""
    try:
        file_ext = file.filename.split(".")[-1].lower()
        if file_ext not in ["pdf", "txt", "docx"]:
            raise HTTPException(400, "Unsupported file type")
        
        doc_id = str(uuid.uuid4())
        file_path = UPLOAD_DIR / f"{doc_id}.{file_ext}"
        
        content = await file.read()
        with open(file_path, "wb") as f:
            f.write(content)
        
        text = DocumentParser.parse_document(str(file_path), file_ext)
        cleaned_text = DocumentParser.clean_text(text)
        
        rag_service.create_vector_store(
            doc_id,
            cleaned_text,
            metadata={"type": "job_description", "filename": file.filename}
        )
        
        return UploadResponse(
            document_id=doc_id,
            filename=file.filename,
            file_type=file_ext,
            status="success",
            message="Job description uploaded and processed successfully"
        )
    
    except Exception as e:
        raise HTTPException(500, f"Error processing job description: {str(e)}")