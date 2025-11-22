const express = require('express');
const router = express.Router();
const Chat = require('../models/Chat');
const Session = require('../models/Session');

// Save chat message
router.post('/save', async (req, res) => {
  try {
    const {
      session_id,
      resume_id,
      jd_id,
      question,
      answer,
      confidence,
      sources
    } = req.body;

    // Create chat entry
    const chat = new Chat({
      session_id,
      resume_id,
      jd_id,
      question,
      answer,
      confidence,
      sources: sources || []
    });

    await chat.save();

    // Update or create session
    let session = await Session.findOne({ session_id });
    
    if (!session) {
      session = new Session({
        session_id,
        resume_id,
        jd_id,
        metadata: {
          total_questions: 1
        }
      });
    } else {
      session.metadata.total_questions += 1;
      await session.updateActivity();
    }

    await session.save();

    res.status(201).json({
      success: true,
      message: 'Chat saved successfully',
      chat_id: chat._id
    });

  } catch (error) {
    console.error('Error saving chat:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Get chat history for a session
router.get('/history/:session_id', async (req, res) => {
  try {
    const { session_id } = req.params;
    const { limit = 50, skip = 0 } = req.query;

    const chats = await Chat.find({ session_id })
      .sort({ timestamp: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip));

    const total = await Chat.countDocuments({ session_id });

    res.json({
      success: true,
      data: chats,
      pagination: {
        total,
        limit: parseInt(limit),
        skip: parseInt(skip),
        has_more: total > (parseInt(skip) + parseInt(limit))
      }
    });

  } catch (error) {
    console.error('Error fetching chat history:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Get all chats for a resume-jd pair
router.get('/pair/:resume_id/:jd_id', async (req, res) => {
  try {
    const { resume_id, jd_id } = req.params;

    const chats = await Chat.find({ resume_id, jd_id })
      .sort({ timestamp: -1 });

    res.json({
      success: true,
      data: chats,
      total: chats.length
    });

  } catch (error) {
    console.error('Error fetching chats:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Delete chat history
router.delete('/session/:session_id', async (req, res) => {
  try {
    const { session_id } = req.params;

    await Chat.deleteMany({ session_id });
    await Session.findOneAndDelete({ session_id });

    res.json({
      success: true,
      message: 'Chat history deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting chat history:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Get chat statistics
router.get('/stats/:session_id', async (req, res) => {
  try {
    const { session_id } = req.params;

    const stats = await Chat.aggregate([
      { $match: { session_id } },
      {
        $group: {
          _id: '$session_id',
          total_questions: { $sum: 1 },
          avg_confidence: { $avg: '$confidence' },
          first_question: { $min: '$timestamp' },
          last_question: { $max: '$timestamp' }
        }
      }
    ]);

    res.json({
      success: true,
      data: stats[0] || {}
    });

  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router;