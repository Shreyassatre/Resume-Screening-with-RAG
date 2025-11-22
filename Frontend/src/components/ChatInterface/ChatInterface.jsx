import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import './ChatInterface.css';

const ChatMessage = ({ message, isUser }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
      className={`chat-message ${isUser ? 'user-message' : 'ai-message'}`}
    >
      <div className="message-avatar">
        {isUser ? (
          <div className="avatar-user">👤</div>
        ) : (
          <div className="avatar-ai">🤖</div>
        )}
      </div>
      
      <div className="message-content-wrapper">
        <div className="message-bubble">
          <p className="message-text">{message.text}</p>
          
          {!isUser && message.confidence && (
            <div className="message-meta">
              <div className="confidence-bar-container">
                <div className="confidence-label">
                  <span>Confidence</span>
                  <span className="confidence-value">{message.confidence.toFixed(1)}%</span>
                </div>
                <div className="confidence-bar">
                  <motion.div
                    className="confidence-bar-fill"
                    initial={{ width: 0 }}
                    animate={{ width: `${message.confidence}%` }}
                    transition={{ duration: 0.8, delay: 0.2 }}
                  />
                </div>
              </div>
            </div>
          )}
        </div>
        
        <p className="message-timestamp">
          {new Date(message.timestamp).toLocaleTimeString([], { 
            hour: '2-digit', 
            minute: '2-digit' 
          })}
        </p>
      </div>
    </motion.div>
  );
};

const ChatInterface = ({ onSendMessage, messages, loading }) => {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    onSendMessage(input);
    setInput('');
  };

  const suggestedQuestions = [
    "Does this candidate have backend development experience?",
    "What is their educational background?",
    "Do they have experience with cloud technologies?",
    "What programming languages do they know?",
    "How many years of total experience do they have?",
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="card chat-interface-card"
    >
      <div className="chat-header">
        <div className="chat-title-section">
          <h3 className="chat-title">
            <span className="chat-icon">💬</span>
            Ask Questions About the Candidate
          </h3>
          <p className="chat-subtitle">Get instant AI-powered answers from the resume</p>
        </div>
        {messages.length > 0 && (
          <div className="chat-stats">
            <span className="stat-badge">{messages.length} messages</span>
          </div>
        )}
      </div>

      {/* Messages */}
      <div className="messages-container">
        {messages.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">💭</div>
            <h4 className="empty-title">No messages yet</h4>
            <p className="empty-description">Start a conversation by asking a question below</p>
          </div>
        ) : (
          <AnimatePresence>
            {messages.map((message, index) => (
              <ChatMessage key={index} message={message} isUser={message.isUser} />
            ))}
          </AnimatePresence>
        )}
        
        {loading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="typing-indicator"
          >
            <div className="typing-avatar">🤖</div>
            <div className="typing-bubble">
              <div className="typing-dots">
                <motion.div
                  className="dot"
                  animate={{ y: [0, -10, 0] }}
                  transition={{ duration: 0.6, repeat: Infinity, delay: 0 }}
                />
                <motion.div
                  className="dot"
                  animate={{ y: [0, -10, 0] }}
                  transition={{ duration: 0.6, repeat: Infinity, delay: 0.2 }}
                />
                <motion.div
                  className="dot"
                  animate={{ y: [0, -10, 0] }}
                  transition={{ duration: 0.6, repeat: Infinity, delay: 0.4 }}
                />
              </div>
            </div>
          </motion.div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Questions */}
      {messages.length === 0 && (
        <div className="suggested-questions">
          <p className="suggested-label">💡 Try asking:</p>
          <div className="suggestions-grid">
            {suggestedQuestions.map((question, index) => (
              <button
                key={index}
                onClick={() => setInput(question)}
                className="suggestion-btn"
              >
                <span className="suggestion-icon">❓</span>
                <span className="suggestion-text">{question}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input */}
      <form onSubmit={handleSubmit} className="chat-input-form">
        <div className="input-wrapper">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your question here..."
            className="chat-input"
            disabled={loading}
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="send-btn"
          >
            {loading ? (
              <span className="loading-spinner">⏳</span>
            ) : (
              <span className="send-icon">➤</span>
            )}
          </button>
        </div>
      </form>
    </motion.div>
  );
};

export default ChatInterface;