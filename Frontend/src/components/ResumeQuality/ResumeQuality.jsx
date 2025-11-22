import React from 'react';
import { motion } from 'framer-motion';
import './ResumeQuality.css';

const QualityMetric = ({ label, score, maxScore = 100 }) => {
  const percentage = (score / maxScore) * 100;
  
  const getColor = (score) => {
    if (score >= 80) return '#10b981';
    if (score >= 60) return '#f59e0b';
    return '#ef4444';
  };

  return (
    <div className="quality-metric">
      <div className="metric-header">
        <span className="metric-label">{label}</span>
        <span className="metric-score">{score}%</span>
      </div>
      <div className="metric-bar">
        <motion.div
          className="metric-bar-fill"
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 1, delay: 0.2 }}
          style={{ background: getColor(score) }}
        />
      </div>
    </div>
  );
};

const ResumeQuality = ({ qualityData }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="card resume-quality-card"
    >
      <h3 className="section-title">
        <span className="title-icon">⭐</span>
        Resume Quality Analysis
      </h3>

      <div className="quality-metrics">
        <QualityMetric label="Overall Quality" score={qualityData.overall_score} />
        <QualityMetric label="Formatting" score={qualityData.formatting_score} />
        <QualityMetric label="Content Quality" score={qualityData.content_score} />
        <QualityMetric label="Keyword Optimization" score={qualityData.keyword_optimization} />
        <QualityMetric label="ATS Compatibility" score={qualityData.ats_compatibility} />
      </div>

      {qualityData.suggestions && qualityData.suggestions.length > 0 && (
        <div className="suggestions-section">
          <h4 className="suggestions-title">💡 Improvement Suggestions</h4>
          <ul className="suggestions-list">
            {qualityData.suggestions.map((suggestion, index) => (
              <motion.li
                key={index}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
                className="suggestion-item"
              >
                {suggestion}
              </motion.li>
            ))}
          </ul>
        </div>
      )}
    </motion.div>
  );
};

export default ResumeQuality;