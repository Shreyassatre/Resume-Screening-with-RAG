const mongoose = require('mongoose');

const sessionSchema = new mongoose.Schema({
  session_id: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  resume_id: {
    type: String,
    required: true
  },
  jd_id: {
    type: String,
    required: true
  },
  user_id: {
    type: String,
    default: 'anonymous'
  },
  status: {
    type: String,
    enum: ['active', 'completed', 'archived'],
    default: 'active'
  },
  metadata: {
    resume_filename: String,
    jd_filename: String,
    match_score: Number,
    total_questions: {
      type: Number,
      default: 0
    }
  },
  created_at: {
    type: Date,
    default: Date.now
  },
  last_activity: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Update last activity on any interaction
sessionSchema.methods.updateActivity = function() {
  this.last_activity = new Date();
  return this.save();
};

module.exports = mongoose.model('Session', sessionSchema);