import React from 'react';
import { motion } from 'framer-motion';
import { CircularProgressbar, buildStyles } from 'react-circular-progressbar';
import 'react-circular-progressbar/dist/styles.css';
import './MatchScoreCard.css';

const ScoreCircle = ({ score, label, color }) => {
  return (
    <motion.div
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      transition={{ duration: 0.5, type: 'spring' }}
      className="score-circle"
    >
      <div className="score-chart">
        <CircularProgressbar
          value={score}
          text={`${score}%`}
          styles={buildStyles({
            textSize: '24px',
            pathColor: color,
            textColor: color,
            trailColor: '#e5e7eb',
          })}
        />
      </div>
      <p className="score-label">{label}</p>
    </motion.div>
  );
};

const MatchScoreCard = ({ matchScore }) => {
  const getScoreColor = (score) => {
    if (score >= 80) return '#10b981';
    if (score >= 60) return '#f59e0b';
    return '#ef4444';
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="card match-score-card"
    >
      <h2 className="card-title gradient-text">Match Analysis</h2>
      
      <div className="overall-score-section">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ duration: 0.7, type: 'spring', delay: 0.2 }}
          className="overall-score"
        >
          <div className="overall-chart">
            <CircularProgressbar
              value={matchScore.overall_score}
              text={`${matchScore.overall_score}%`}
              styles={buildStyles({
                textSize: '20px',
                pathColor: getScoreColor(matchScore.overall_score),
                textColor: getScoreColor(matchScore.overall_score),
                trailColor: '#e5e7eb',
                pathTransition: 'stroke-dashoffset 1s ease 0s',
              })}
            />
          </div>
          <h3 className="overall-label">Overall Match</h3>
        </motion.div>
      </div>

      <div className="detailed-scores">
        <ScoreCircle
          score={matchScore.skill_match}
          label="Skills"
          color={getScoreColor(matchScore.skill_match)}
        />
        <ScoreCircle
          score={matchScore.experience_match}
          label="Experience"
          color={getScoreColor(matchScore.experience_match)}
        />
        <ScoreCircle
          score={matchScore.education_match}
          label="Education"
          color={getScoreColor(matchScore.education_match)}
        />
      </div>
    </motion.div>
  );
};

export default MatchScoreCard;