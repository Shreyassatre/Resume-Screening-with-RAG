from openai import OpenAI
from app.config import get_settings
from typing import Dict, Any, List, Optional
import json
import re

settings = get_settings()

class LLMService:
    _client: Optional[OpenAI] = None
    
    def __init__(self):
        self.model_name = settings.LLM_MODEL
        self.embedding_model_name = settings.EMBEDDING_MODEL
    
    @property
    def client(self) -> OpenAI:
        """Lazy load OpenAI client"""
        if self._client is None:
            self._client = OpenAI(api_key=settings.OPENAI_API_KEY)
            print("✅ OpenAI client initialized")
        return self._client
    
    def get_embeddings(self, texts: List[str]) -> List[List[float]]:
        """Get embeddings using OpenAI"""
        try:
            print(f"🔄 Generating embeddings for {len(texts)} texts...")
            
            # OpenAI allows batch embedding
            response = self.client.embeddings.create(
                model=self.embedding_model_name,
                input=texts
            )
            
            embeddings = [item.embedding for item in response.data]
            print(f"✅ Generated {len(embeddings)} embeddings")
            return embeddings
        except Exception as e:
            print(f"Error getting embeddings: {e}")
            raise
    
    def get_query_embedding(self, query: str) -> List[float]:
        """Get embedding for a single query"""
        try:
            response = self.client.embeddings.create(
                model=self.embedding_model_name,
                input=query
            )
            
            return response.data[0].embedding
        except Exception as e:
            print(f"Error getting query embedding: {e}")
            raise
    
    def _call_openai(self, prompt: str, temperature: float = None) -> str:
        """Call OpenAI Chat API"""
        try:
            response = self.client.chat.completions.create(
                model=self.model_name,
                messages=[
                    {
                        "role": "system",
                        "content": "You are an expert AI recruiter and resume analyzer. Provide accurate, helpful, and detailed responses in JSON format when requested."
                    },
                    {
                        "role": "user",
                        "content": prompt
                    }
                ],
                temperature=temperature or settings.LLM_TEMPERATURE,
                max_tokens=settings.MAX_TOKENS,
            )
            
            return response.choices[0].message.content
        except Exception as e:
            print(f"OpenAI API Error: {e}")
            raise
    
    def _extract_json(self, text: str) -> dict:
        """Extract JSON from LLM response"""
        try:
            # Try to find JSON in markdown code blocks
            if "```json" in text:
                text = text.split("```json")[1].split("```")[0].strip()
            elif "```" in text:
                text = text.split("```")[1].split("```")[0].strip()
            
            # Remove any leading/trailing text
            json_match = re.search(r'\{.*\}|\[.*\]', text, re.DOTALL)
            if json_match:
                return json.loads(json_match.group())
            
            return json.loads(text)
        except Exception as e:
            print(f"JSON extraction error: {e}")
            print(f"Raw text: {text[:500]}...")
            return {}
    
    async def extract_resume_entities(self, resume_text: str) -> Dict[str, Any]:
        """Extract structured information from resume"""
        prompt = f"""
You are an expert resume parser. Extract the following information from the resume and return it in JSON format.

Resume:
{resume_text[:4000]}

Extract:
1. Skills (with proficiency level and years of experience if mentioned)
2. Work Experience (title, company, duration, description, technologies used)
3. Education (degree, institution, graduation year, field of study)
4. Certifications
5. Languages
6. Total years of professional experience

Return ONLY valid JSON in this exact format:
{{
    "skills": [
        {{"name": "Python", "proficiency": "Expert", "years_of_experience": 5}}
    ],
    "experience": [
        {{
            "title": "Senior Developer",
            "company": "Tech Corp",
            "duration": "2020-2023",
            "description": "Led backend development",
            "technologies": ["Python", "FastAPI"]
        }}
    ],
    "education": [
        {{
            "degree": "B.S. Computer Science",
            "institution": "MIT",
            "graduation_year": "2018",
            "field_of_study": "Computer Science"
        }}
    ],
    "certifications": ["AWS Certified Developer"],
    "languages": ["English", "Spanish"],
    "total_years_experience": 5
}}
"""
        
        result = self._call_openai(prompt, temperature=0.3)
        return self._extract_json(result) or {
            "skills": [],
            "experience": [],
            "education": [],
            "certifications": [],
            "languages": [],
            "total_years_experience": 0
        }
    
    async def extract_jd_requirements(self, jd_text: str) -> Dict[str, Any]:
        """Extract requirements from job description"""
        prompt = f"""
You are an expert job description analyzer. Extract requirements and return in JSON format.

Job Description:
{jd_text[:4000]}

Extract:
1. Required skills (technical and soft skills)
2. Preferred skills
3. Required experience (years and type)
4. Required education
5. Preferred education
6. Key responsibilities
7. Nice to have qualifications

Return ONLY valid JSON:
{{
    "required_skills": ["Python", "FastAPI"],
    "preferred_skills": ["Docker", "Kubernetes"],
    "required_experience": {{"years": 5, "type": "Backend Development"}},
    "required_education": "Bachelor's in Computer Science",
    "preferred_education": "Master's in Computer Science",
    "key_responsibilities": ["Design APIs", "Lead team"],
    "nice_to_have": ["Open source contributions"]
}}
"""
        
        result = self._call_openai(prompt, temperature=0.3)
        return self._extract_json(result) or {
            "required_skills": [],
            "preferred_skills": [],
            "required_experience": {"years": 0, "type": ""},
            "required_education": "",
            "preferred_education": "",
            "key_responsibilities": [],
            "nice_to_have": []
        }
    
    async def calculate_match_score(self, resume_entities: Dict, jd_requirements: Dict) -> Dict[str, float]:
        """Calculate detailed match scores"""
        prompt = f"""
You are an expert recruiter. Analyze the match between candidate and job requirements.

Candidate Resume:
{json.dumps(resume_entities, indent=2)}

Job Requirements:
{json.dumps(jd_requirements, indent=2)}

Calculate match scores (0-100) for:
1. Overall match
2. Skill match
3. Experience match
4. Education match

Return ONLY valid JSON:
{{
    "overall_score": 85,
    "skill_match": 90,
    "experience_match": 80,
    "education_match": 85
}}
"""
        
        result = self._call_openai(prompt, temperature=0.2)
        return self._extract_json(result) or {
            "overall_score": 0,
            "skill_match": 0,
            "experience_match": 0,
            "education_match": 0
        }
    
    async def identify_strengths_and_gaps(self, resume_entities: Dict, jd_requirements: Dict) -> Dict[str, Any]:
        """Identify strengths, gaps, and recommendations"""
        prompt = f"""
Analyze the candidate against job requirements.

Resume:
{json.dumps(resume_entities, indent=2)}

Job Requirements:
{json.dumps(jd_requirements, indent=2)}

Identify:
1. Strengths (what makes this candidate stand out)
2. Gaps (what's missing or weak)
3. Missing skills
4. Matching skills
5. Overall recommendation

Return ONLY valid JSON:
{{
    "strengths": [
        {{"category": "Technical Skills", "description": "5 years Python experience", "impact": "high"}}
    ],
    "gaps": [
        {{"category": "Cloud", "description": "No AWS experience", "severity": "moderate", "recommendation": "Consider AWS certification"}}
    ],
    "missing_skills": ["Kubernetes", "Docker"],
    "matching_skills": ["Python", "FastAPI", "PostgreSQL"],
    "overall_summary": "Strong technical candidate with solid backend experience",
    "recommendation": "Move to interview - good fit with minor gaps",
    "interview_readiness": "Ready for technical interview"
}}
"""
        
        result = self._call_openai(prompt, temperature=0.3)
        return self._extract_json(result) or {
            "strengths": [],
            "gaps": [],
            "missing_skills": [],
            "matching_skills": [],
            "overall_summary": "",
            "recommendation": "",
            "interview_readiness": ""
        }
    
    async def generate_interview_questions(self, resume_entities: Dict, jd_requirements: Dict) -> List[Dict]:
        """Generate tailored interview questions"""
        prompt = f"""
Generate 10 tailored interview questions based on the candidate's background and job requirements.

Candidate Resume:
{json.dumps(resume_entities, indent=2)}

Job Requirements:
{json.dumps(jd_requirements, indent=2)}

Generate questions across:
- Technical skills (5 questions)
- Experience verification (3 questions)
- Behavioral/Cultural fit (2 questions)

Return ONLY valid JSON array:
[
    {{
        "question": "Can you explain your experience with FastAPI in production?",
        "category": "Technical",
        "difficulty": "Medium",
        "rationale": "Candidate lists 3 years FastAPI experience"
    }}
]
"""
        
        result = self._call_openai(prompt, temperature=0.7)
        parsed = self._extract_json(result)
        
        if isinstance(parsed, list):
            return parsed
        return []
    
    async def analyze_resume_quality(self, resume_text: str) -> Dict[str, Any]:
        """Analyze resume quality and provide improvement suggestions"""
        prompt = f"""
You are an expert resume reviewer. Analyze this resume and provide quality scores.

Resume:
{resume_text[:4000]}

Evaluate:
1. Overall quality (0-100)
2. Formatting quality (0-100)
3. Content quality (0-100)
4. Keyword optimization (0-100)
5. ATS compatibility (0-100)
6. Improvement suggestions (list)

Return ONLY valid JSON:
{{
    "overall_score": 85,
    "formatting_score": 90,
    "content_score": 80,
    "keyword_optimization": 75,
    "ats_compatibility": 85,
    "suggestions": [
        "Add more quantifiable achievements",
        "Include action verbs",
        "Optimize for ATS with standard section headers"
    ]
}}
"""
        
        result = self._call_openai(prompt, temperature=0.3)
        return self._extract_json(result) or {
            "overall_score": 0,
            "formatting_score": 0,
            "content_score": 0,
            "keyword_optimization": 0,
            "ats_compatibility": 0,
            "suggestions": []
        }
    
    async def analyze_career_progression(self, resume_entities: Dict) -> Dict[str, Any]:
        """Analyze career progression and provide insights"""
        prompt = f"""
Analyze the candidate's career progression and provide insights.

Resume:
{json.dumps(resume_entities, indent=2)}

Provide:
1. Career progression analysis
2. Next role suggestions (3-5)
3. Skill development path
4. Estimated salary range (if possible to infer)
5. Market demand assessment

Return ONLY valid JSON:
{{
    "career_progression": "Strong upward trajectory from Junior to Senior roles",
    "next_role_suggestions": ["Tech Lead", "Engineering Manager", "Principal Engineer"],
    "skill_development_path": ["System Design", "Leadership", "Cloud Architecture"],
    "estimated_salary_range": "$120k-$160k",
    "market_demand": "High demand for these skills in current market"
}}
"""
        
        result = self._call_openai(prompt, temperature=0.5)
        return self._extract_json(result) or {
            "career_progression": "",
            "next_role_suggestions": [],
            "skill_development_path": [],
            "estimated_salary_range": None,
            "market_demand": ""
        }
    
    async def answer_question_with_context(self, context: str, question: str) -> str:
        """Answer question based on provided context (for RAG)"""
        prompt = f"""
You are an expert recruiter assistant. Answer the question based ONLY on the provided context.

Context:
{context}

Question: {question}

Provide a clear, concise answer. If the information is not in the context, say "I don't have enough information to answer this question based on the provided resume."

Answer:
"""
        
        return self._call_openai(prompt, temperature=0.3)