import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import FileUpload from '../../components/FileUpload/FileUpload';
import { uploadResume, uploadJobDescription } from '../../config/api';
import toast, { Toaster } from 'react-hot-toast';
import './HomePage.css';

const HomePage = () => {
  const navigate = useNavigate();
  const [resumeFile, setResumeFile] = useState(null);
  const [jdFile, setJdFile] = useState(null);
  const [resumeId, setResumeId] = useState(null);
  const [jdId, setJdId] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleResumeUpload = async (file) => {
    try {
      toast.loading('Uploading resume...', { id: 'resume' });
      const response = await uploadResume(file);
      setResumeId(response.document_id);
      setResumeFile(file);
      toast.success('Resume uploaded successfully!', { id: 'resume' });
    } catch (error) {
      toast.error('Failed to upload resume', { id: 'resume' });
      console.error(error);
    }
  };

  const handleJdUpload = async (file) => {
    try {
      toast.loading('Uploading job description...', { id: 'jd' });
      const response = await uploadJobDescription(file);
      setJdId(response.document_id);
      setJdFile(file);
      toast.success('Job description uploaded successfully!', { id: 'jd' });
    } catch (error) {
      toast.error('Failed to upload job description', { id: 'jd' });
      console.error(error);
    }
  };

  const handleAnalyze = () => {
    if (!resumeId || !jdId) {
      toast.error('Please upload both resume and job description');
      return;
    }

    navigate('/analysis', { state: { resumeId, jdId } });
  };

  return (
    <div className="home-page">
      <Toaster position="top-right" />
      
      <div className="container">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="hero-section"
        >
          <motion.div
            animate={{ 
              scale: [1, 1.1, 1],
              rotate: [0, 5, -5, 0]
            }}
            transition={{ duration: 3, repeat: Infinity, repeatDelay: 2 }}
            className="hero-icon"
          >
            ✨
          </motion.div>
          
          <h1 className="hero-title">
            <span className="gradient-text">AI-Powered Resume Screening</span>
          </h1>
          <p className="hero-subtitle">
            Get instant AI-driven insights, match scores, and interview questions.
            Upload your resume and job description to get started.
          </p>
        </motion.div>

        {/* Upload Section */}
        <div className="upload-section">
          <FileUpload
            onFileSelect={handleResumeUpload}
            type="resume"
            label="📄 Upload Resume"
          />
          <FileUpload
            onFileSelect={handleJdUpload}
            type="job-description"
            label="📋 Upload Job Description"
          />
        </div>

        {/* Analyze Button */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="analyze-section"
        >
          <button
            onClick={handleAnalyze}
            disabled={!resumeId || !jdId || loading}
            className="btn btn-primary analyze-btn"
          >
            <span className="btn-icon">🚀</span>
            <span>Analyze with AI</span>
          </button>
        </motion.div>

        {/* Features */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.5 }}
          className="features-section"
        >
          {[
            {
              title: 'Smart Matching',
              description: 'AI-powered analysis with detailed match scores',
              icon: '🎯',
            },
            {
              title: 'RAG Q&A',
              description: 'Ask any question about the candidate',
              icon: '💬',
            },
            {
              title: 'Interview Prep',
              description: 'Get tailored interview questions instantly',
              icon: '📝',
            },
          ].map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.6 + index * 0.1 }}
              className="feature-card"
            >
              <div className="feature-icon">{feature.icon}</div>
              <h3 className="feature-title">{feature.title}</h3>
              <p className="feature-description">{feature.description}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </div>
  );
};

export default HomePage;