import React from 'react';
import { motion } from 'framer-motion';
import './SkillsComparison.css';

const SkillsComparison = ({ matchingSkills, missingSkills }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="card skills-comparison-card"
    >
      <h3 className="section-title">Skills Comparison</h3>
      
      <div className="skills-container">
        {/* Matching Skills */}
        <div className="skills-section">
          <div className="skills-header">
            <span className="skills-icon success">✓</span>
            <h4 className="skills-subtitle">Matching Skills</h4>
          </div>
          <div className="skills-list">
            {matchingSkills.map((skill, index) => (
              <motion.span
                key={index}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
                className="badge badge-success"
              >
                {skill}
              </motion.span>
            ))}
          </div>
        </div>

        {/* Missing Skills */}
        <div className="skills-section">
          <div className="skills-header">
            <span className="skills-icon danger">✕</span>
            <h4 className="skills-subtitle">Missing Skills</h4>
          </div>
          <div className="skills-list">
            {missingSkills.map((skill, index) => (
              <motion.span
                key={index}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
                className="badge badge-danger"
              >
                {skill}
              </motion.span>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default SkillsComparison;