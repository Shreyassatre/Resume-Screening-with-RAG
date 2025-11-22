import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import './HistoryCard.css';

const HistoryCard = ({ analysis, onDelete, onStatusChange }) => {
  const navigate = useNavigate();

  const getScoreColor = (score) => {
    if (score >= 80) return '#10b981';
    if (score >= 60) return '#f59e0b';
    return '#ef4444';
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: '#6c757d',
      reviewing: '#0dcaf0',
      shortlisted: '#0d6efd',
      interviewed: '#ffc107',
      hired: '#28a745',
      rejected: '#dc3545'
    };
    return colors[status] || '#6c757d';
  };

  const handleView = () => {
    navigate('/analysis', {
      state: {
        resumeId: analysis.resume_id,
        jdId: analysis.jd_id,
        fromHistory: true
      }
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="history-card"
    >
      <div className="history-card-header">
        <div className="candidate-info">
          <h3 className="candidate-name">{analysis.candidate_name}</h3>
          <p className="position-title">{analysis.position_title}</p>
        </div>
        <div
          className="overall-score-badge"
          style={{ background: getScoreColor(analysis.match_score.overall_score) }}
        >
          {analysis.match_score.overall_score}%
        </div>
      </div>

      <div className="history-card-body">
        <div className="score-breakdown">
          <div className="score-item">
            <span className="score-label">Skills</span>
            <span className="score-value">{analysis.match_score.skill_match}%</span>
          </div>
          <div className="score-item">
            <span className="score-label">Experience</span>
            <span className="score-value">{analysis.match_score.experience_match}%</span>
          </div>
          <div className="score-item">
            <span className="score-label">Education</span>
            <span className="score-value">{analysis.match_score.education_match}%</span>
          </div>
        </div>

        {analysis.overall_summary && (
          <p className="summary-text">{analysis.overall_summary.substring(0, 150)}...</p>
        )}

        {analysis.tags && analysis.tags.length > 0 && (
          <div className="tags-container">
            {analysis.tags.map((tag, index) => (
              <span key={index} className="tag">{tag}</span>
            ))}
          </div>
        )}
      </div>

      <div className="history-card-footer">
        <div className="footer-left">
          <select
            value={analysis.status}
            onChange={(e) => onStatusChange(analysis._id, e.target.value)}
            className="status-select"
            style={{ borderColor: getStatusColor(analysis.status) }}
          >
            <option value="pending">Pending</option>
            <option value="reviewing">Reviewing</option>
            <option value="shortlisted">Shortlisted</option>
            <option value="interviewed">Interviewed</option>
            <option value="hired">Hired</option>
            <option value="rejected">Rejected</option>
          </select>
          <span className="date-text">
            {new Date(analysis.createdAt).toLocaleDateString()}
          </span>
        </div>
        <div className="footer-right">
          <button onClick={handleView} className="btn-view">
            View Details
          </button>
          <button onClick={() => onDelete(analysis._id)} className="btn-delete">
            🗑️
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default HistoryCard;