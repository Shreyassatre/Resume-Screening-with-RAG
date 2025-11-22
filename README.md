# 📄 AI-Powered Resume Screening System with RAG

A comprehensive, intelligent resume screening platform that leverages **RAG (Retrieval Augmented Generation)** and **OpenAI** to analyze candidate resumes against job descriptions, providing instant insights, match scores, and AI-powered Q&A capabilities.

[![Python](https://img.shields.io/badge/Python-3.9+-blue.svg)](https://www.python.org/downloads/)
[![Node.js](https://img.shields.io/badge/Node.js-18+-green.svg)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-18+-61DAFB.svg)](https://reactjs.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.109+-009688.svg)](https://fastapi.tiangolo.com/)

---

## 🌟 Features

### Core Features
- ✅ **Resume & JD Upload** - Support for PDF, TXT, and DOCX formats
- ✅ **AI-Powered Analysis** - Comprehensive resume evaluation using OpenAI GPT models
- ✅ **Match Scoring** - Detailed scoring across skills, experience, and education
- ✅ **RAG-Powered Q&A** - Ask natural language questions about candidates
- ✅ **Strengths & Gaps Identification** - Automated candidate assessment
- ✅ **Skills Comparison** - Visual comparison of required vs. candidate skills

### Advanced Features
- 🚀 **Smart Entity Extraction** - Automatic parsing of skills, experience, and education
- 🚀 **Resume Quality Analysis** - ATS compatibility and optimization suggestions
- 🚀 **Interview Question Generation** - Tailored questions based on candidate profile
- 🚀 **Career Insights** - Progression analysis and next role suggestions
- 🚀 **Session Management** - Track and manage screening sessions
- 🚀 **Chat History** - Persistent conversation storage
- 🚀 **Cached Results** - No re-analysis on page refresh

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      Frontend (React)                        │
│                    Port: 3000                                │
└──────────────┬──────────────────────────────┬───────────────┘
               │                               │
               ▼                               ▼
┌──────────────────────────┐    ┌─────────────────────────────┐
│   Python Backend         │    │   Node.js Backend           │
│   (FastAPI)              │    │   (Express)                 │
│   Port: 8000             │    │   Port: 4000                │
│                          │    │                             │
│   • Resume Processing    │    │   • Session Management      │
│   • OpenAI LLM           │    │   • Chat Storage            │
│   • OpenAI Embeddings    │    │   • MongoDB Integration     │
│   • RAG Pipeline         │    │                             │
│   • ChromaDB (Vector DB) │    │                             │
└──────────────────────────┘    └──────────────┬──────────────┘
                                                │
                                                ▼
                                    ┌───────────────────────┐
                                    │   MongoDB Atlas       │
                                    │   (Cloud Database)    │
                                    └───────────────────────┘
```

---

## 🛠️ Tech Stack

### Backend (Python)
- **Framework:** FastAPI
- **LLM:** OpenAI GPT-3.5/GPT-4
- **Embeddings:** OpenAI text-embedding-3-small
- **Vector Database:** ChromaDB
- **Document Parsing:** pdfplumber, python-docx

### Backend (Node.js)
- **Framework:** Express.js
- **Database:** MongoDB (Atlas)
- **ODM:** Mongoose
- **Session Management:** UUID

### Frontend
- **Framework:** React 18
- **Routing:** React Router v6
- **Animations:** Framer Motion
- **HTTP Client:** Axios
- **Notifications:** React Hot Toast
- **File Upload:** React Dropzone
- **Charts:** React Circular Progressbar

---

## 📋 Prerequisites

- **Python** 3.9 or higher
- **Node.js** 18 or higher
- **npm** or **yarn**
- **MongoDB Atlas** account (free tier works)
- **OpenAI API** key

---

## 🚀 Quick Start

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/resume-screening-rag.git
cd resume-screening-rag
```

### 2. Setup Python Backend

```bash
cd python-backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Create .env file
cp .env.example .env

# Add your OpenAI API key to .env
# OPENAI_API_KEY=your_openai_api_key_here
```

### 3. Setup Node.js Backend

```bash
cd node-backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Add your MongoDB connection string to .env
# MONGODB_URI=your_mongodb_atlas_connection_string
```

### 4. Setup Frontend

```bash
cd resumescreening

# Install dependencies
npm install

# Create .env file (already has default values)
# REACT_APP_PYTHON_API_URL=http://localhost:8000
# REACT_APP_NODE_API_URL=http://localhost:4000
```

---

## 🔑 Configuration

### Python Backend Configuration

Create `.env` file in `python-backend/` directory:

```env
# OpenAI API Key (Required)
OPENAI_API_KEY=sk-your-openai-api-key-here

# Vector Database
CHROMA_PERSIST_DIRECTORY=./chroma_db

# Node.js Backend URL
NODE_BACKEND_URL=http://localhost:4000

# Environment
ENVIRONMENT=development

# Model Configuration (Optional)
LLM_MODEL=gpt-3.5-turbo
EMBEDDING_MODEL=text-embedding-3-small
MAX_TOKENS=2000
LLM_TEMPERATURE=0.7
```

**Get OpenAI API Key:**
1. Visit https://platform.openai.com/api-keys
2. Sign in or create an account
3. Click "Create new secret key"
4. Copy and paste into `.env`

### Node.js Backend Configuration

Create `.env` file in `node-backend/` directory:

```env
# MongoDB Connection (Required)
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/resume_screening?retryWrites=true&w=majority

# Server Port
PORT=4000

# Environment
NODE_ENV=development
```

**Get MongoDB Atlas Connection String:**
1. Visit https://www.mongodb.com/cloud/atlas
2. Create free account
3. Create a cluster (free tier)
4. Click "Connect" → "Connect your application"
5. Copy connection string
6. Replace `<username>` and `<password>` with your credentials

### Frontend Configuration

Create `.env` file in `resumescreening/` directory:

```env
REACT_APP_PYTHON_API_URL=http://localhost:8000
REACT_APP_NODE_API_URL=http://localhost:4000
```

---

## ▶️ Running the Application

You'll need **3 terminal windows** to run all services:

### Terminal 1: Python Backend

```bash
cd python-backend
source venv/bin/activate  # On Windows: venv\Scripts\activate
python -m uvicorn app.main:app --reload --port 8000
```

✅ Server running at: `http://localhost:8000`  
📚 API Docs: `http://localhost:8000/docs`

### Terminal 2: Node.js Backend

```bash
cd node-backend
npm start
```

✅ Server running at: `http://localhost:4000`

### Terminal 3: React Frontend

```bash
cd resumescreening
npm start
```

✅ Application running at: `http://localhost:3000`

---

## 📖 Usage Guide

### 1. Upload Documents

- Navigate to the home page
- Upload a resume (PDF, TXT, or DOCX)
- Upload a job description (PDF, TXT, or DOCX)
- Click **"Analyze with AI"**

### 2. View Analysis Results

The analysis page provides:

#### **Overview Tab**
- Overall match score (0-100%)
- Detailed scores for skills, experience, and education
- Strengths and gaps analysis
- Skills comparison (matching vs. missing)

#### **Details Tab**
- Resume quality analysis
- ATS compatibility score
- Career progression insights
- Next role suggestions
- Skill development path

#### **Interview Tab**
- 10 tailored interview questions
- Categorized by type (Technical, Behavioral, Experience)
- Difficulty levels
- Rationale for each question

#### **Chat Tab**
- Ask any question about the candidate
- RAG-powered answers with context
- Confidence scores
- Conversation history

### 3. Chat with the AI

Example questions you can ask:

- "Does the candidate have Python experience?"
- "What is their educational background?"
- "How many years of total experience do they have?"
- "What are their main technical skills?"
- "Have they worked with cloud technologies?"
- "What programming languages do they know?"

---

## 📁 Project Structure

```
resume-screening-rag/
├── python-backend/              # FastAPI backend
│   ├── app/
│   │   ├── config.py           # Configuration settings
│   │   ├── main.py             # FastAPI application
│   │   ├── models/
│   │   │   └── schemas.py      # Pydantic models
│   │   ├── routes/
│   │   │   ├── upload.py       # File upload endpoints
│   │   │   ├── analysis.py     # Analysis endpoints
│   │   │   └── chat.py         # Chat endpoints
│   │   ├── services/
│   │   │   ├── llm_service.py  # OpenAI integration
│   │   │   ├── rag_service.py  # RAG pipeline
│   │   │   └── analysis_service.py
│   │   └── utils/
│   │       ├── parsers.py      # Document parsers
│   │       └── text_splitter.py
│   ├── uploads/                # Uploaded files
│   ├── chroma_db/              # Vector database
│   ├── requirements.txt
│   ├── .env
│   └── .env.example
│
├── node-backend/               # Express backend
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js           # MongoDB connection
│   │   ├── models/
│   │   │   ├── Chat.js         # Chat model
│   │   │   └── Session.js      # Session model
│   │   ├── routes/
│   │   │   ├── chat.js         # Chat routes
│   │   │   └── session.js      # Session routes
│   │   └── index.js            # Express app
│   ├── package.json
│   ├── .env
│   └── .env.example
│
└── resumescreening/            # React frontend
    ├── public/
    ├── src/
    │   ├── components/
    │   │   ├── FileUpload/
    │   │   ├── MatchScoreCard/
    │   │   ├── StrengthsGaps/
    │   │   ├── SkillsComparison/
    │   │   ├── ChatInterface/
    │   │   ├── InterviewQuestions/
    │   │   ├── ResumeQuality/
    │   │   ├── CareerInsights/
    │   │   └── Loading/
    │   ├── pages/
    │   │   ├── HomePage/
    │   │   └── AnalysisPage/
    │   ├── config/
    │   │   └── api.js
    │   ├── styles/
    │   │   └── components.css
    │   ├── App.js
    │   └── index.js
    ├── package.json
    ├── .env
    └── .env.example
```

---

## 🔌 API Documentation

### Python Backend (Port 8000)

#### Upload Endpoints

**Upload Resume**
```http
POST /api/upload/resume
Content-Type: multipart/form-data

Response:
{
  "document_id": "uuid-here",
  "filename": "resume.pdf",
  "file_type": "pdf",
  "status": "success",
  "message": "Resume uploaded and processed successfully"
}
```

**Upload Job Description**
```http
POST /api/upload/job-description
Content-Type: multipart/form-data
```

#### Analysis Endpoints

**Comprehensive Analysis**
```http
POST /api/analysis/comprehensive
Content-Type: application/json

{
  "resume_id": "uuid",
  "jd_id": "uuid"
}

Response:
{
  "match_score": {
    "overall_score": 85,
    "skill_match": 90,
    "experience_match": 80,
    "education_match": 85
  },
  "strengths": [...],
  "gaps": [...],
  "matching_skills": [...],
  "missing_skills": [...],
  "overall_summary": "...",
  "recommendation": "...",
  "interview_readiness": "..."
}
```

**Resume Quality Analysis**
```http
POST /api/analysis/quality
Content-Type: application/json

{
  "resume_id": "uuid"
}
```

**Interview Questions**
```http
POST /api/analysis/interview-questions
Content-Type: application/json

{
  "resume_id": "uuid",
  "jd_id": "uuid"
}
```

**Career Insights**
```http
POST /api/analysis/career-insights
Content-Type: application/json

{
  "resume_id": "uuid"
}
```

#### Chat Endpoints

**Ask Question (RAG)**
```http
POST /api/chat/query?resume_id=uuid&jd_id=uuid
Content-Type: application/json

{
  "question": "Does the candidate have Python experience?",
  "session_id": "uuid"
}

Response:
{
  "answer": "Yes, the candidate has 5 years of Python experience...",
  "sources": ["chunk1", "chunk2"],
  "confidence": 92.5,
  "session_id": "uuid",
  "timestamp": "2024-01-01T00:00:00"
}
```

### Node.js Backend (Port 4000)

#### Session Endpoints

**Create Session**
```http
POST /api/session/create
Content-Type: application/json

{
  "resume_id": "uuid",
  "jd_id": "uuid"
}
```

**Get Session**
```http
GET /api/session/{session_id}
```

#### Chat Endpoints

**Save Chat**
```http
POST /api/chat/save
Content-Type: application/json

{
  "session_id": "uuid",
  "resume_id": "uuid",
  "jd_id": "uuid",
  "question": "...",
  "answer": "...",
  "confidence": 92.5
}
```

**Get Chat History**
```http
GET /api/chat/history/{session_id}
```

---

## 🔧 Troubleshooting

### Python Backend Issues

**Issue:** `ModuleNotFoundError: No module named 'app'`
```bash
# Make sure you're in the python-backend directory
cd python-backend
python -m uvicorn app.main:app --reload --port 8000
```

**Issue:** `OpenAI API key not found`
```bash
# Check .env file exists and has the correct key
cat .env | grep OPENAI_API_KEY
```

**Issue:** `ChromaDB errors`
```bash
# Delete and recreate the vector database
rm -rf chroma_db
# Restart the server and re-upload documents
```

### Node.js Backend Issues

**Issue:** `MongoDB connection failed`
```bash
# Check your MongoDB URI in .env
# Make sure IP is whitelisted in MongoDB Atlas
# Test connection: https://www.mongodb.com/docs/atlas/troubleshoot-connection/
```

**Issue:** `Port 4000 already in use`
```bash
# Change port in .env
PORT=4001
```

### Frontend Issues

**Issue:** `Cannot connect to backend`
```bash
# Make sure both backends are running
# Check .env file has correct URLs
REACT_APP_PYTHON_API_URL=http://localhost:8000
REACT_APP_NODE_API_URL=http://localhost:4000
```

**Issue:** `CORS errors`
```bash
# Check that CORS is enabled in both backends
# Python: app/main.py - CORS middleware
# Node: src/index.js - cors configuration
```

---

## 🧪 Testing

### Test Python Backend

```bash
# Health check
curl http://localhost:8000/health

# Test upload (with a test file)
curl -X POST "http://localhost:8000/api/upload/resume" \
  -F "file=@test_resume.pdf"
```

### Test Node.js Backend

```bash
# Health check
curl http://localhost:4000/health

# Test session creation
curl -X POST "http://localhost:4000/api/session/create" \
  -H "Content-Type: application/json" \
  -d '{"resume_id": "test", "jd_id": "test"}'
```

---

## 💡 How RAG Works

This system implements **true RAG** (not just direct LLM calls):

1. **Document Upload** → Resume and JD are uploaded
2. **Text Chunking** → Documents are split into semantic chunks (800 chars with 150 overlap)
3. **Embedding Generation** → Each chunk is converted to vector embeddings using OpenAI
4. **Vector Storage** → Embeddings stored in ChromaDB (persistent)
5. **Query Processing** → User question is converted to embedding
6. **Similarity Search** → Top-K relevant chunks retrieved based on vector similarity
7. **Context Augmentation** → Retrieved chunks sent to LLM as context
8. **Answer Generation** → LLM generates answer based on retrieved context only

**Why RAG vs Direct LLM?**
- ✅ Prevents hallucination (answers based on actual documents)
- ✅ Provides source attribution
- ✅ Better accuracy for specific questions
- ✅ Works with documents larger than context window
- ✅ More cost-effective (only relevant chunks sent to LLM)

---

## 🎯 Best Practices

### Document Quality
- Use clear, well-formatted resumes
- Job descriptions should include specific requirements
- PDF format recommended for best parsing

### API Usage
- Cache results using sessionStorage (already implemented)
- Batch multiple questions in one session
- Use appropriate model based on needs:
  - `gpt-3.5-turbo` for speed and cost
  - `gpt-4` for better quality

### Security
- Never commit `.env` files
- Rotate API keys regularly
- Use environment variables for all secrets
- Implement rate limiting in production

---

## 📊 Performance Optimization

### Already Implemented
- ✅ SessionStorage caching (no re-analysis on refresh)
- ✅ Lazy loading of models
- ✅ Batch embedding generation
- ✅ Efficient chunking strategy
- ✅ Optimized vector search

### Future Improvements
- [ ] Redis caching layer
- [ ] Background job processing
- [ ] Database query optimization
- [ ] CDN for static assets
- [ ] Load balancing

---

## 🌐 Deployment

### Python Backend (FastAPI)

**Using Gunicorn:**
```bash
gunicorn app.main:app -w 4 -k uvicorn.workers.UvicornWorker --bind 0.0.0.0:8000
```

**Using Docker:**
```dockerfile
FROM python:3.9-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt
COPY . .
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

### Node.js Backend

**Using PM2:**
```bash
npm install -g pm2
pm2 start src/index.js --name "resume-screening-node"
```

**Using Docker:**
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
CMD ["node", "src/index.js"]
```

### Frontend (React)

**Build for production:**
```bash
npm run build
# Serve the build folder with nginx, vercel, or netlify
```

---
