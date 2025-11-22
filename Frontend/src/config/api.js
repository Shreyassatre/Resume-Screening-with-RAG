import axios from 'axios';

const PYTHON_API_URL = process.env.REACT_APP_PYTHON_API_URL || 'http://localhost:8000';
const NODE_API_URL = process.env.REACT_APP_NODE_API_URL || 'http://localhost:4000';

export const pythonAPI = axios.create({
  baseURL: PYTHON_API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const nodeAPI = axios.create({
  baseURL: NODE_API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Upload service
export const uploadResume = async (file) => {
  const formData = new FormData();
  formData.append('file', file);
  
  const response = await pythonAPI.post('/api/upload/resume', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  
  return response.data;
};

export const uploadJobDescription = async (file) => {
  const formData = new FormData();
  formData.append('file', file);
  
  const response = await pythonAPI.post('/api/upload/job-description', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  
  return response.data;
};

// Analysis service
export const getComprehensiveAnalysis = async (resumeId, jdId) => {
  const response = await pythonAPI.post('/api/analysis/comprehensive', {
    resume_id: resumeId,
    jd_id: jdId,
  });
  
  return response.data;
};

export const getResumeQuality = async (resumeId) => {
  const response = await pythonAPI.post('/api/analysis/quality', {
    resume_id: resumeId,
  });
  
  return response.data;
};

export const getInterviewQuestions = async (resumeId, jdId) => {
  const response = await pythonAPI.post('/api/analysis/interview-questions', {
    resume_id: resumeId,
    jd_id: jdId,
  });
  
  return response.data;
};

export const getCareerInsights = async (resumeId) => {
  const response = await pythonAPI.post('/api/analysis/career-insights', {
    resume_id: resumeId,
  });
  
  return response.data;
};

// Chat service
export const askQuestion = async (resumeId, jdId, question, sessionId = null) => {
  const response = await pythonAPI.post(`/api/chat/query?resume_id=${resumeId}&jd_id=${jdId}`, {
    question,
    session_id: sessionId,
  });
  
  return response.data;
};

export const getChatHistory = async (sessionId) => {
  const response = await nodeAPI.get(`/api/chat/history/${sessionId}`);
  return response.data;
};

// Session service
export const createSession = async (resumeId, jdId) => {
  const response = await nodeAPI.post('/api/session/create', {
    resume_id: resumeId,
    jd_id: jdId,
  });
  
  return response.data;
};

export const getAnalysisHistory = async (filters = {}) => {
  const params = new URLSearchParams();
  
  if (filters.status) params.append('status', filters.status);
  if (filters.tags) params.append('tags', filters.tags);
  if (filters.min_score) params.append('min_score', filters.min_score);
  if (filters.max_score) params.append('max_score', filters.max_score);
  if (filters.search) params.append('search', filters.search);
  if (filters.sort) params.append('sort', filters.sort);
  if (filters.limit) params.append('limit', filters.limit);
  if (filters.skip) params.append('skip', filters.skip);
  
  const response = await nodeAPI.get(`/api/history?${params.toString()}`);
  return response.data;
};

export const getAnalysisById = async (id) => {
  const response = await nodeAPI.get(`/api/history/${id}`);
  return response.data;
};

export const createAnalysisHistory = async (data) => {
  const response = await nodeAPI.post('/api/history', data);
  return response.data;
};

export const updateAnalysisHistory = async (id, updates) => {
  const response = await nodeAPI.patch(`/api/history/${id}`, updates);
  return response.data;
};

export const deleteAnalysisHistory = async (id) => {
  const response = await nodeAPI.delete(`/api/history/${id}`);
  return response.data;
};

export const addNoteToAnalysis = async (id, note, addedBy) => {
  const response = await nodeAPI.post(`/api/history/${id}/notes`, {
    note,
    added_by: addedBy
  });
  return response.data;
};

export const getAllTags = async () => {
  const response = await nodeAPI.get('/api/history/meta/tags');
  return response.data;
};

export const getHistoryStats = async () => {
  const response = await nodeAPI.get('/api/history/meta/stats');
  return response.data;
};