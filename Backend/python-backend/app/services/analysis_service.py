from app.services.llm_service import LLMService
from app.services.rag_service import RAGService
from app.models.schemas import (
    AnalysisResult, MatchScore, Strength, Gap,
    ResumeEntity, Skill, Experience, Education,
    ResumeQualityScore, InterviewQuestion, CareerInsight
)
from typing import Dict, Any, List

class AnalysisService:
    def __init__(self):
        self.llm_service = LLMService()
        self.rag_service = RAGService()
    
    async def comprehensive_analysis(
        self,
        resume_text: str,
        jd_text: str,
        resume_id: str,
        jd_id: str
    ) -> AnalysisResult:
        """Perform comprehensive resume analysis"""
        
        # Extract entities
        resume_entities_raw = await self.llm_service.extract_resume_entities(resume_text)
        jd_requirements = await self.llm_service.extract_jd_requirements(jd_text)
        
        # Calculate match scores
        match_scores = await self.llm_service.calculate_match_score(
            resume_entities_raw,
            jd_requirements
        )
        
        # Identify strengths and gaps
        analysis = await self.llm_service.identify_strengths_and_gaps(
            resume_entities_raw,
            jd_requirements
        )
        
        # Parse resume entities
        resume_entities = self._parse_resume_entities(resume_entities_raw)
        
        # Create match score object
        match_score = MatchScore(**match_scores)
        
        # Parse strengths
        strengths = [Strength(**s) for s in analysis.get("strengths", [])]
        
        # Parse gaps
        gaps = [Gap(**g) for g in analysis.get("gaps", [])]
        
        return AnalysisResult(
            match_score=match_score,
            strengths=strengths,
            gaps=gaps,
            missing_skills=analysis.get("missing_skills", []),
            matching_skills=analysis.get("matching_skills", []),
            resume_entities=resume_entities,
            jd_requirements=jd_requirements,
            overall_summary=analysis.get("overall_summary", ""),
            recommendation=analysis.get("recommendation", ""),
            interview_readiness=analysis.get("interview_readiness", "")
        )
    
    def _parse_resume_entities(self, raw_entities: Dict) -> ResumeEntity:
        """Parse raw entities into structured objects"""
        skills = [Skill(**s) for s in raw_entities.get("skills", [])]
        experience = [Experience(**e) for e in raw_entities.get("experience", [])]
        education = [Education(**e) for e in raw_entities.get("education", [])]
        
        return ResumeEntity(
            skills=skills,
            experience=experience,
            education=education,
            certifications=raw_entities.get("certifications", []),
            languages=raw_entities.get("languages", []),
            total_years_experience=raw_entities.get("total_years_experience", 0)
        )
    
    async def generate_interview_questions(
        self,
        resume_text: str,
        jd_text: str
    ) -> List[InterviewQuestion]:
        """Generate interview questions"""
        resume_entities = await self.llm_service.extract_resume_entities(resume_text)
        jd_requirements = await self.llm_service.extract_jd_requirements(jd_text)
        
        questions_raw = await self.llm_service.generate_interview_questions(
            resume_entities,
            jd_requirements
        )
        
        return [InterviewQuestion(**q) for q in questions_raw]
    
    async def analyze_resume_quality(self, resume_text: str) -> ResumeQualityScore:
        """Analyze resume quality"""
        quality_raw = await self.llm_service.analyze_resume_quality(resume_text)
        return ResumeQualityScore(**quality_raw)
    
    async def analyze_career(self, resume_text: str) -> CareerInsight:
        """Analyze career progression"""
        resume_entities = await self.llm_service.extract_resume_entities(resume_text)
        career_raw = await self.llm_service.analyze_career_progression(resume_entities)
        return CareerInsight(**career_raw)