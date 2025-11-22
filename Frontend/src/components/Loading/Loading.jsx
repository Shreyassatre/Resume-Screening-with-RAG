import React from 'react';
import { motion } from 'framer-motion';
import './Loading.css';

const Loading = ({ message = 'Loading...' }) => {
  return (
    <div className="loading-container">
      <motion.div
        className="loading-spinner"
        animate={{ rotate: 360 }}
        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
      >
        <div className="spinner-circle"></div>
      </motion.div>
      <p className="loading-message">{message}</p>
    </div>
  );
};

export default Loading;