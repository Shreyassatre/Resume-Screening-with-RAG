const express = require('express');
const router = express.Router();
const AnalysisHistory = require('../models/AnalysisHistory');

// Get all analysis history with filters
router.get('/', async (req, res) => {
  try {
    const {
      status,
      tags,
      min_score,
      max_score,
      search,
      sort = '-createdAt',
      limit = 50,
      skip = 0
    } = req.query;

    // Build query
    const query = {};

    if (status) {
      query.status = status;
    }

    if (tags) {
      const tagArray = tags.split(',').map(t => t.trim());
      query.tags = { $in: tagArray };
    }

    if (min_score || max_score) {
      query['match_score.overall_score'] = {};
      if (min_score) query['match_score.overall_score'].$gte = parseFloat(min_score);
      if (max_score) query['match_score.overall_score'].$lte = parseFloat(max_score);
    }

    if (search) {
      query.$or = [
        { candidate_name: { $regex: search, $options: 'i' } },
        { position_title: { $regex: search, $options: 'i' } },
        { department: { $regex: search, $options: 'i' } }
      ];
    }

    const total = await AnalysisHistory.countDocuments(query);

    const analyses = await AnalysisHistory.find(query)
      .sort(sort)
      .limit(parseInt(limit))
      .skip(parseInt(skip))
      .select('-__v');

    res.json({
      success: true,
      data: analyses,
      pagination: {
        total,
        limit: parseInt(limit),
        skip: parseInt(skip),
        has_more: total > (parseInt(skip) + parseInt(limit))
      }
    });

  } catch (error) {
    console.error('Error fetching history:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Get single analysis by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const analysis = await AnalysisHistory.findById(id);

    if (!analysis) {
      return res.status(404).json({
        success: false,
        error: 'Analysis not found'
      });
    }

    // Increment view count
    await analysis.incrementViews();

    res.json({
      success: true,
      data: analysis
    });

  } catch (error) {
    console.error('Error fetching analysis:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Create new analysis history
router.post('/', async (req, res) => {
  try {
    const analysis = new AnalysisHistory(req.body);
    await analysis.save();

    res.status(201).json({
      success: true,
      data: analysis
    });

  } catch (error) {
    console.error('Error creating analysis:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Update analysis
router.patch('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const analysis = await AnalysisHistory.findByIdAndUpdate(
      id,
      { 
        $set: updates,
        updated_by: updates.updated_by || 'system'
      },
      { new: true }
    );

    if (!analysis) {
      return res.status(404).json({
        success: false,
        error: 'Analysis not found'
      });
    }

    res.json({
      success: true,
      data: analysis
    });

  } catch (error) {
    console.error('Error updating analysis:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Add note to analysis
router.post('/:id/notes', async (req, res) => {
  try {
    const { id } = req.params;
    const { note, added_by } = req.body;

    const analysis = await AnalysisHistory.findById(id);

    if (!analysis) {
      return res.status(404).json({
        success: false,
        error: 'Analysis not found'
      });
    }

    analysis.recruiter_notes.push({
      note,
      added_by: added_by || 'system',
      added_at: new Date()
    });

    await analysis.save();

    res.json({
      success: true,
      data: analysis
    });

  } catch (error) {
    console.error('Error adding note:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Delete analysis
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const analysis = await AnalysisHistory.findByIdAndDelete(id);

    if (!analysis) {
      return res.status(404).json({
        success: false,
        error: 'Analysis not found'
      });
    }

    res.json({
      success: true,
      message: 'Analysis deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting analysis:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Get all unique tags
router.get('/meta/tags', async (req, res) => {
  try {
    const tags = await AnalysisHistory.distinct('tags');

    res.json({
      success: true,
      data: tags.filter(tag => tag) // Remove null/empty
    });

  } catch (error) {
    console.error('Error fetching tags:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Get statistics
router.get('/meta/stats', async (req, res) => {
  try {
    const total = await AnalysisHistory.countDocuments();
    
    const byStatus = await AnalysisHistory.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    const avgScore = await AnalysisHistory.aggregate([
      {
        $group: {
          _id: null,
          average: { $avg: '$match_score.overall_score' }
        }
      }
    ]);

    res.json({
      success: true,
      data: {
        total,
        by_status: byStatus,
        average_score: avgScore[0]?.average || 0
      }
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