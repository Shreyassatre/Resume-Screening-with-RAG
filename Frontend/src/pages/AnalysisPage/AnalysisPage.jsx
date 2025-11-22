import React, { useState, useEffect, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast, { Toaster } from 'react-hot-toast';
import {
  getComprehensiveAnalysis,
  getResumeQuality,
  getInterviewQuestions,
  getCareerInsights,
  askQuestion,
  createSession,
} from '../../config/api';
import MatchScoreCard from '../../components/MatchScoreCard/MatchScoreCard';
import StrengthsGaps from '../../components/StrengthsGaps/StrengthsGaps';
import SkillsComparison from '../../components/SkillsComparison/SkillsComparison';
import ChatInterface from '../../components/ChatInterface/ChatInterface';
import InterviewQuestions from '../../components/InterviewQuestions/InterviewQuestions';
import ResumeQuality from '../../components/ResumeQuality/ResumeQuality';
import CareerInsights from '../../components/CareerInsights/CareerInsights';
import Loading from '../../components/Loading/Loading';
import './AnalysisPage.css';

const AnalysisPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { resumeId, jdId } = location.state || {};

  const [analysisData, setAnalysisData] = useState(null);
  const [qualityData, setQualityData] = useState(null);
  const [interviewQuestions, setInterviewQuestions] = useState([]);
  const [careerInsights, setCareerInsights] = useState(null);
  const [chatMessages, setChatMessages] = useState([]);
  const [sessionId, setSessionId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [chatLoading, setChatLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');

  // Storage keys
  const STORAGE_KEY = `analysis_${resumeId}_${jdId}`;
  const CHAT_KEY = `chat_${resumeId}_${jdId}`;
  const SESSION_KEY = `session_${resumeId}_${jdId}`;

  // Save to sessionStorage
  const saveToStorage = useCallback((data) => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify({
        analysisData: data.analysis,
        qualityData: data.quality,
        interviewQuestions: data.questions,
        careerInsights: data.insights,
        timestamp: Date.now()
      }));
    } catch (error) {
      console.error('Error saving to storage:', error);
    }
  }, [STORAGE_KEY]);

  // Load from sessionStorage
  const loadFromStorage = useCallback(() => {
    try {
      const stored = sessionStorage.getItem(STORAGE_KEY);
      if (stored) {
        const data = JSON.parse(stored);
        // Check if data is less than 1 hour old
        const oneHour = 60 * 60 * 1000;
        if (Date.now() - data.timestamp < oneHour) {
          return data;
        }
      }
      return null;
    } catch (error) {
      console.error('Error loading from storage:', error);
      return null;
    }
  }, [STORAGE_KEY]);

  // Save chat messages
  const saveChatToStorage = useCallback((messages) => {
    try {
      sessionStorage.setItem(CHAT_KEY, JSON.stringify(messages));
    } catch (error) {
      console.error('Error saving chat:', error);
    }
  }, [CHAT_KEY]);

  // Load chat messages
  const loadChatFromStorage = useCallback(() => {
    try {
      const stored = sessionStorage.getItem(CHAT_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Error loading chat:', error);
      return [];
    }
  }, [CHAT_KEY]);

  // Save session ID
  const saveSessionId = useCallback((id) => {
    try {
      sessionStorage.setItem(SESSION_KEY, id);
    } catch (error) {
      console.error('Error saving session ID:', error);
    }
  }, [SESSION_KEY]);

  // Load session ID
  const loadSessionId = useCallback(() => {
    try {
      return sessionStorage.getItem(SESSION_KEY);
    } catch (error) {
      console.error('Error loading session ID:', error);
      return null;
    }
  }, [SESSION_KEY]);

  const loadAllData = useCallback(async () => {
    try {
      setLoading(true);

      // Try to load from storage first
      const cachedData = loadFromStorage();
      const cachedChat = loadChatFromStorage();
      const cachedSessionId = loadSessionId();

      if (cachedData) {
        console.log('✅ Loading from cache - no API calls needed');
        setAnalysisData(cachedData.analysisData);
        setQualityData(cachedData.qualityData);
        setInterviewQuestions(cachedData.interviewQuestions);
        setCareerInsights(cachedData.careerInsights);
        setChatMessages(cachedChat);
        setSessionId(cachedSessionId);
        toast.success('Loaded cached analysis');
        setLoading(false);
        return;
      }

      console.log('📡 Fetching fresh data from API...');

      // Create or get session
      let currentSessionId = cachedSessionId;
      if (!currentSessionId) {
        const sessionResponse = await createSession(resumeId, jdId);
        currentSessionId = sessionResponse.session_id;
        setSessionId(currentSessionId);
        saveSessionId(currentSessionId);
      } else {
        setSessionId(currentSessionId);
      }

      // Load all analysis data in parallel
      const [analysis, quality, questions, insights] = await Promise.all([
        getComprehensiveAnalysis(resumeId, jdId),
        getResumeQuality(resumeId),
        getInterviewQuestions(resumeId, jdId),
        getCareerInsights(resumeId),
      ]);

      setAnalysisData(analysis);
      setQualityData(quality);
      setInterviewQuestions(questions);
      setCareerInsights(insights);

      // Save to storage
      saveToStorage({
        analysis,
        quality,
        questions,
        insights
      });

      toast.success('Analysis complete!');
    } catch (error) {
      console.error('Error loading data:', error);
      toast.error('Failed to load analysis');
    } finally {
      setLoading(false);
    }
  }, [resumeId, jdId, loadFromStorage, loadChatFromStorage, loadSessionId, saveToStorage, saveSessionId]);

  useEffect(() => {
    if (!resumeId || !jdId) {
      navigate('/');
      return;
    }

    loadAllData();
  }, [resumeId, jdId, navigate, loadAllData]);

  const handleSendMessage = async (message) => {
    setChatLoading(true);

    // Add user message
    const userMessage = {
      text: message,
      isUser: true,
      timestamp: new Date(),
    };
    
    const updatedMessages = [...chatMessages, userMessage];
    setChatMessages(updatedMessages);
    saveChatToStorage(updatedMessages);

    try {
      const response = await askQuestion(resumeId, jdId, message, sessionId);

      const aiMessage = {
        text: response.answer,
        isUser: false,
        timestamp: new Date(),
        confidence: response.confidence,
      };

      const finalMessages = [...updatedMessages, aiMessage];
      setChatMessages(finalMessages);
      saveChatToStorage(finalMessages);
    } catch (error) {
      console.error('Error asking question:', error);
      toast.error('Failed to get answer');

      const errorMessage = {
        text: 'Sorry, I encountered an error. Please try again.',
        isUser: false,
        timestamp: new Date(),
      };
      
      const finalMessages = [...updatedMessages, errorMessage];
      setChatMessages(finalMessages);
      saveChatToStorage(finalMessages);
    } finally {
      setChatLoading(false);
    }
  };

  if (loading) {
    return <Loading message="Analyzing resume and job description..." />;
  }

  if (!analysisData) {
    return (
      <div className="analysis-page">
        <div className="container">
          <div className="error-state">
            <h2>No data available</h2>
            <button onClick={() => navigate('/')} className="btn btn-primary">
              Go Back Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="analysis-page">
      <Toaster position="top-right" />

      <div className="container">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="page-header"
        >
          <button onClick={() => navigate('/')} className="back-btn">
            ← Back to Home
          </button>
          <h1 className="page-title gradient-text">Analysis Results</h1>
          <p className="page-subtitle">
            {analysisData.overall_summary}
          </p>
        </motion.div>

        {/* Tabs */}
        <div className="tabs-container">
          <button
            className={`tab ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            📊 Overview
          </button>
          <button
            className={`tab ${activeTab === 'details' ? 'active' : ''}`}
            onClick={() => setActiveTab('details')}
          >
            📋 Details
          </button>
          <button
            className={`tab ${activeTab === 'interview' ? 'active' : ''}`}
            onClick={() => setActiveTab('interview')}
          >
            📝 Interview
          </button>
          <button
            className={`tab ${activeTab === 'chat' ? 'active' : ''}`}
            onClick={() => setActiveTab('chat')}
          >
            💬 Chat ({chatMessages.length})
          </button>
        </div>

        {/* Content */}
        <div className="tab-content">
          {activeTab === 'overview' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="overview-content"
            >
              <MatchScoreCard matchScore={analysisData.match_score} />
              
              <div className="spacer"></div>
              
              <StrengthsGaps
                strengths={analysisData.strengths}
                gaps={analysisData.gaps}
              />
              
              <div className="spacer"></div>
              
              <SkillsComparison
                matchingSkills={analysisData.matching_skills}
                missingSkills={analysisData.missing_skills}
              />
            </motion.div>
          )}

          {activeTab === 'details' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="details-content"
            >
              <ResumeQuality qualityData={qualityData} />
              
              <div className="spacer"></div>
              
              <CareerInsights insights={careerInsights} />
            </motion.div>
          )}

          {activeTab === 'interview' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <InterviewQuestions questions={interviewQuestions} />
            </motion.div>
          )}

          {activeTab === 'chat' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <ChatInterface
                onSendMessage={handleSendMessage}
                messages={chatMessages}
                loading={chatLoading}
              />
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AnalysisPage;