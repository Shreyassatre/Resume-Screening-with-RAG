import React from 'react';
import { motion } from 'framer-motion';
import './InterviewQuestions.css';

const InterviewQuestions = ({ questions }) => {
  const categoryColors = {
    Technical: '#667eea',
    Behavioral: '#f093fb',
    Experience: '#4facfe',
  };

  const difficultyColors = {
    Easy: '#10b981',
    Medium: '#f59e0b',
    Hard: '#ef4444',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="card interview-questions-card"
    >
      <div className="questions-header">
        <h3 className="section-title">
          <span className="title-icon">📝</span>
          Suggested Interview Questions
        </h3>
        <span className="questions-count">{questions.length} Questions</span>
      </div>

      <div className="questions-list">
        {questions.map((q, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3, delay: index * 0.1 }}
            className="question-item"
          >
            <div className="question-number">{index + 1}</div>
            <div className="question-content">
              <div className="question-header">
                <p className="question-text">{q.question}</p>
                <div className="question-badges">
                  <span 
                    className="category-badge"
                    style={{ background: categoryColors[q.category] || '#999' }}
                  >
                    {q.category}
                  </span>
                  <span 
                    className="difficulty-badge"
                    style={{ background: difficultyColors[q.difficulty] || '#999' }}
                  >
                    {q.difficulty}
                  </span>
                </div>
              </div>
              <p className="question-rationale">
                <strong>Why ask this:</strong> {q.rationale}
              </p>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
};

export default InterviewQuestions;