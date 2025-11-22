import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion } from 'framer-motion';
import './FileUpload.css';

const FileUpload = ({ onFileSelect, type = "resume", label }) => {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  const onDrop = useCallback((acceptedFiles) => {
    if (acceptedFiles.length > 0) {
      const selectedFile = acceptedFiles[0];
      setFile(selectedFile);
      setUploading(true);
      
      setTimeout(() => {
        setUploading(false);
        onFileSelect(selectedFile);
      }, 1000);
    }
  }, [onFileSelect]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'text/plain': ['.txt'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
    },
    maxFiles: 1,
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="file-upload-container"
    >
      <label className="upload-label">{label}</label>
      
      <div
        {...getRootProps()}
        className={`dropzone ${isDragActive ? 'active' : ''} ${file ? 'uploaded' : ''}`}
      >
        <input {...getInputProps()} />
        
        {uploading ? (
          <div className="upload-status">
            <div className="spinner"></div>
            <p className="upload-text">Uploading...</p>
            <div className="progress-bar">
              <motion.div
                className="progress-bar-fill"
                initial={{ width: '0%' }}
                animate={{ width: '100%' }}
                transition={{ duration: 1 }}
              />
            </div>
          </div>
        ) : file ? (
          <div className="file-info">
            <div className="file-icon">📄</div>
            <p className="file-name">{file.name}</p>
            <p className="file-size">{(file.size / 1024).toFixed(2)} KB</p>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setFile(null);
              }}
              className="remove-btn"
            >
              Remove
            </button>
          </div>
        ) : (
          <div className="upload-prompt">
            <div className="upload-icon">☁️</div>
            <p className="upload-title">
              {isDragActive ? "Drop the file here..." : "Drag & drop or click to upload"}
            </p>
            <p className="upload-subtitle">Supports PDF, TXT, DOCX (Max 10MB)</p>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default FileUpload;