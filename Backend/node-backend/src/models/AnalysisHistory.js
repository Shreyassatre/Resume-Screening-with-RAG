const mongoose = require('mongoose');

const analysisHistorySchema = new mongoose.Schema({
  resume_id: {
    type: String,
    required: true,
    index: true
  },
  jd_id: {
    type: String,
    required: true,
    index: true
  },
  session_id: {
    type: String,
    required: true
  },
  
  // Candidate Information
  candidate_name: {
    type: String,
    default: 'Unknown Candidate'
  },
  candidate_email: String,
  candidate_phone: String,
  
  // Job Information
  position_title: {
    type: String,
    default: 'Unknown Position'
  },
  department: String,
  location: String,
  
  // Analysis Results
  match_score: {
    overall_score: { type: Number, default: 0 },
    skill_match: { type: Number, default: 0 },
    experience_match: { type: Number, default: 0 },
    education_match: { type: Number, default: 0 }
  },
  
  // Summary
  overall_summary: String,
  recommendation: String,
  interview_readiness: String,
  
  // Tags and Status
  tags: [{
    type: String,
    trim: true
  }],
  status: {
    type: String,
    enum: ['pending', 'reviewing', 'shortlisted', 'rejected', 'interviewed', 'hired'],
    default: 'pending'
  },
  
  // File Information
  resume_filename: String,
  jd_filename: String,
  
  // Notes and Comments
  notes: String,
  recruiter_notes: [{
    note: String,
    added_by: String,
    added_at: {
      type: Date,
      default: Date.now
    }
  }],
  
  // Metadata
  created_by: {
    type: String,
    default: 'system'
  },
  updated_by: String,
  
  // Tracking
  views_count: {
    type: Number,
    default: 0
  },
  last_viewed_at: Date,
  
  // Additional data
  metadata: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  }
}, {
  timestamps: true
});

// Indexes for efficient querying
analysisHistorySchema.index({ tags: 1 });
analysisHistorySchema.index({ status: 1 });
analysisHistorySchema.index({ 'match_score.overall_score': -1 });
analysisHistorySchema.index({ createdAt: -1 });
analysisHistorySchema.index({ candidate_name: 'text', position_title: 'text' });

// Methods
analysisHistorySchema.methods.incrementViews = function() {
  this.views_count += 1;
  this.last_viewed_at = new Date();
  return this.save();
};

module.exports = mongoose.model('AnalysisHistory', analysisHistorySchema);