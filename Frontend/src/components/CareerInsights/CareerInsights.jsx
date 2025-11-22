import React from 'react';
import { motion } from 'framer-motion';
import './CareerInsights.css';

const CareerInsights = ({ insights }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="card career-insights-card"
    >
      <h3 className="section-title">
        <span className="title-icon">🚀</span>
        Career Insights
      </h3>

      <div className="insights-grid">
        {/* Career Progression */}
        <div className="insight-box">
          <h4 className="insight-title">📈 Career Progression</h4>
          <p className="insight-content">{insights.career_progression}</p>
        </div>

        {/* Next Role Suggestions */}
        <div className="insight-box">
          <h4 className="insight-title">🎯 Next Role Suggestions</h4>
          <div className="role-suggestions">
            {insights.next_role_suggestions?.map((role, index) => (
              <motion.span
                key={index}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
                className="role-badge"
              >
                {role}
              </motion.span>
            ))}
          </div>
        </div>

        {/* Skill Development Path */}
        <div className="insight-box">
          <h4 className="insight-title">📚 Skill Development Path</h4>
          <ul className="skills-path-list">
            {insights.skill_development_path?.map((skill, index) => (
              <motion.li
                key={index}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
                className="skill-path-item"
              >
                <span className="step-number">{index + 1}</span>
                {skill}
              </motion.li>
            ))}
          </ul>
        </div>

        {/* Salary & Market Demand */}
        <div className="insight-box highlight">
          <h4 className="insight-title">💰 Market Insights</h4>
          {insights.estimated_salary_range && (
            <div className="salary-info">
              <span className="salary-label">Estimated Salary:</span>
              <span className="salary-value">{insights.estimated_salary_range}</span>
            </div>
          )}
          <div className="market-demand">
            <span className="demand-label">Market Demand:</span>
            <p className="demand-value">{insights.market_demand}</p>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default CareerInsights;