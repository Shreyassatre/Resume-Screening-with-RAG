from fastapi import APIRouter, HTTPException
from app.models.schemas import (
    AnalysisResult, ResumeQualityScore,
    InterviewQuestion, CareerInsight
)
from app.services.analysis_service import AnalysisService
from app.utils.parsers import DocumentParser
from pydantic import BaseModel
from typing import List
from pathlib import Path

router = APIRouter(prefix="/api/analysis", tags=["Analysis"])
analysis_service = AnalysisService()

UPLOAD_DIR = Path("./uploads")

class AnalysisRequest(BaseModel):
    resume_id: str
    jd_id: str

class QualityRequest(BaseModel):
    resume_id: str

class InterviewQuestionsRequest(BaseModel):
    resume_id: str
    jd_id: str

@router.post("/comprehensive", response_model=AnalysisResult)
async def comprehensive_analysis(request: AnalysisRequest):
    """Perform comprehensive resume analysis"""
    try:
        # Load documents
        resume_text = _load_document(request.resume_id)
        jd_text = _load_document(request.jd_id)
        
        # Perform analysis
        result = await analysis_service.comprehensive_analysis(
            resume_text,
            jd_text,
            request.resume_id,
            request.jd_id
        )
        
        return result
    
    except Exception as e:
        raise HTTPException(500, f"Error performing analysis: {str(e)}")

@router.post("/quality", response_model=ResumeQualityScore)
async def analyze_quality(request: QualityRequest):
    """Analyze resume quality"""
    try:
        resume_text = _load_document(request.resume_id)
        result = await analysis_service.analyze_resume_quality(resume_text)
        return result
    
    except Exception as e:
        raise HTTPException(500, f"Error analyzing quality: {str(e)}")

@router.post("/interview-questions", response_model=List[InterviewQuestion])
async def generate_interview_questions(request: InterviewQuestionsRequest):
    """Generate interview questions"""
    try:
        resume_text = _load_document(request.resume_id)
        jd_text = _load_document(request.jd_id)
        
        questions = await analysis_service.generate_interview_questions(
            resume_text,
            jd_text
        )
        
        return questions
    
    except Exception as e:
        raise HTTPException(500, f"Error generating questions: {str(e)}")

@router.post("/career-insights", response_model=CareerInsight)
async def analyze_career(request: QualityRequest):
    """Analyze career progression"""
    try:
        resume_text = _load_document(request.resume_id)
        result = await analysis_service.analyze_career(resume_text)
        return result
    
    except Exception as e:
        raise HTTPException(500, f"Error analyzing career: {str(e)}")

def _load_document(doc_id: str) -> str:
    """Load document text from file"""
    for ext in ["pdf", "txt", "docx"]:
        file_path = UPLOAD_DIR / f"{doc_id}.{ext}"
        if file_path.exists():
            return DocumentParser.parse_document(str(file_path), ext)
    
    raise FileNotFoundError(f"Document not found: {doc_id}")