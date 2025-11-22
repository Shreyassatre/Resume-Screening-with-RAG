import React from 'react';
import { motion } from 'framer-motion';
import './StrengthsGaps.css';

const StrengthItem = ({ strength, index }) => {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3, delay: index * 0.1 }}
      className="strength-item"
    >
      <div className="item-icon success">✓</div>
      <div className="item-content">
        <div className="item-header">
          <h4 className="item-category">{strength.category}</h4>
          <span className={`impact-badge impact-${strength.impact}`}>
            {strength.impact} impact
          </span>
        </div>
        <p className="item-description">{strength.description}</p>
      </div>
    </motion.div>
  );
};

const GapItem = ({ gap, index }) => {
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3, delay: index * 0.1 }}
      className="gap-item"
    >
      <div className="item-icon danger">✕</div>
      <div className="item-content">
        <div className="item-header">
          <h4 className="item-category">{gap.category}</h4>
          <span className={`severity-badge severity-${gap.severity}`}>
            {gap.severity}
          </span>
        </div>
        <p className="item-description">{gap.description}</p>
        {gap.recommendation && (
          <div className="recommendation">
            <span className="recommendation-icon">💡</span>
            <p className="recommendation-text">{gap.recommendation}</p>
          </div>
        )}
      </div>
    </motion.div>
  );
};

const StrengthsGaps = ({ strengths, gaps }) => {
  return (
    <div className="strengths-gaps-container">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="card strengths-card"
      >
        <div className="section-header">
          <span className="section-icon">✓</span>
          <h3 className="section-title">Strengths</h3>
        </div>
        <div className="items-list">
          {strengths.map((strength, index) => (
            <StrengthItem key={index} strength={strength} index={index} />
          ))}
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="card gaps-card"
      >
        <div className="section-header">
          <span className="section-icon danger">✕</span>
          <h3 className="section-title">Gaps & Areas to Improve</h3>
        </div>
        <div className="items-list">
          {gaps.map((gap, index) => (
            <GapItem key={index} gap={gap} index={index} />
          ))}
        </div>
      </motion.div>
    </div>
  );
};

export default StrengthsGaps;