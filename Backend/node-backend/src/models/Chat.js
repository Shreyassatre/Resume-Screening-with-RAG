const mongoose = require('mongoose');

const chatSchema = new mongoose.Schema({
  session_id: {
    type: String,
    required: true,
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
  question: {
    type: String,
    required: true
  },
  answer: {
    type: String,
    required: true
  },
  confidence: {
    type: Number,
    default: 0
  },
  sources: [{
    type: String
  }],
  timestamp: {
    type: Date,
    default: Date.now
  },
  metadata: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  }
}, {
  timestamps: true
});

// Indexes for efficient querying
chatSchema.index({ session_id: 1, timestamp: -1 });
chatSchema.index({ resume_id: 1, jd_id: 1 });

module.exports = mongoose.model('Chat', chatSchema);