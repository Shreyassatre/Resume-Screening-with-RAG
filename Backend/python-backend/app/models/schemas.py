from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from datetime import datetime
from enum import Enum

class FileType(str, Enum):
    PDF = "pdf"
    TXT = "txt"
    DOCX = "docx"

class UploadResponse(BaseModel):
    document_id: str
    filename: str
    file_type: str
    status: str
    message: str

class Skill(BaseModel):
    name: str
    proficiency: Optional[str] = None
    years_of_experience: Optional[float] = None

class Experience(BaseModel):
    title: str
    company: str
    duration: Optional[str] = None
    description: Optional[str] = None
    technologies: List[str] = []

class Education(BaseModel):
    degree: str
    institution: str
    graduation_year: Optional[str] = None
    field_of_study: Optional[str] = None

class ResumeEntity(BaseModel):
    skills: List[Skill] = []
    experience: List[Experience] = []
    education: List[Education] = []
    certifications: List[str] = []
    languages: List[str] = []
    total_years_experience: Optional[float] = None

class MatchScore(BaseModel):
    overall_score: float = Field(..., ge=0, le=100)
    skill_match: float = Field(..., ge=0, le=100)
    experience_match: float = Field(..., ge=0, le=100)
    education_match: float = Field(..., ge=0, le=100)

class Gap(BaseModel):
    category: str
    description: str
    severity: str  # "critical", "moderate", "minor"
    recommendation: Optional[str] = None

class Strength(BaseModel):
    category: str
    description: str
    impact: str  # "high", "medium", "low"

class AnalysisResult(BaseModel):
    match_score: MatchScore
    strengths: List[Strength]
    gaps: List[Gap]
    missing_skills: List[str]
    matching_skills: List[str]
    resume_entities: ResumeEntity
    jd_requirements: Dict[str, Any]
    overall_summary: str
    recommendation: str
    interview_readiness: str

class ChatMessage(BaseModel):
    question: str
    session_id: Optional[str] = None

class ChatResponse(BaseModel):
    answer: str
    sources: List[str]
    confidence: float
    session_id: str
    timestamp: datetime

class ResumeQualityScore(BaseModel):
    overall_score: float
    formatting_score: float
    content_score: float
    keyword_optimization: float
    ats_compatibility: float
    suggestions: List[str]

class InterviewQuestion(BaseModel):
    question: str
    category: str
    difficulty: str
    rationale: str

class CareerInsight(BaseModel):
    career_progression: str
    next_role_suggestions: List[str]
    skill_development_path: List[str]
    estimated_salary_range: Optional[str] = None
    market_demand: str