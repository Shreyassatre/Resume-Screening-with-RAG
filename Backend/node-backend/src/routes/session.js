const express = require('express');
const router = express.Router();
const Session = require('../models/Session');
const { v4: uuidv4 } = require('uuid');

// Create new session
router.post('/create', async (req, res) => {
  try {
    const { resume_id, jd_id, user_id, metadata } = req.body;

    const session = new Session({
      session_id: uuidv4(),
      resume_id,
      jd_id,
      user_id: user_id || 'anonymous',
      metadata: metadata || {}
    });

    await session.save();

    res.status(201).json({
      success: true,
      session_id: session.session_id,
      data: session
    });

  } catch (error) {
    console.error('Error creating session:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Get session details
router.get('/:session_id', async (req, res) => {
  try {
    const { session_id } = req.params;

    const session = await Session.findOne({ session_id });

    if (!session) {
      return res.status(404).json({
        success: false,
        error: 'Session not found'
      });
    }

    res.json({
      success: true,
      data: session
    });

  } catch (error) {
    console.error('Error fetching session:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Update session metadata
router.patch('/:session_id', async (req, res) => {
  try {
    const { session_id } = req.params;
    const updates = req.body;

    const session = await Session.findOneAndUpdate(
      { session_id },
      { 
        $set: updates,
        last_activity: new Date()
      },
      { new: true }
    );

    if (!session) {
      return res.status(404).json({
        success: false,
        error: 'Session not found'
      });
    }

    res.json({
      success: true,
      data: session
    });

  } catch (error) {
    console.error('Error updating session:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// List all sessions
router.get('/', async (req, res) => {
  try {
    const { status, user_id, limit = 20, skip = 0 } = req.query;

    const query = {};
    if (status) query.status = status;
    if (user_id) query.user_id = user_id;

    const sessions = await Session.find(query)
      .sort({ last_activity: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip));

    const total = await Session.countDocuments(query);

    res.json({
      success: true,
      data: sessions,
      pagination: {
        total,
        limit: parseInt(limit),
        skip: parseInt(skip)
      }
    });

  } catch (error) {
    console.error('Error listing sessions:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Archive session
router.post('/:session_id/archive', async (req, res) => {
  try {
    const { session_id } = req.params;

    const session = await Session.findOneAndUpdate(
      { session_id },
      { status: 'archived' },
      { new: true }
    );

    if (!session) {
      return res.status(404).json({
        success: false,
        error: 'Session not found'
      });
    }

    res.json({
      success: true,
      message: 'Session archived successfully',
      data: session
    });

  } catch (error) {
    console.error('Error archiving session:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router;