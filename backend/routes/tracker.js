const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const Application = require('../models/Application');
const { protect } = require('../middleware/auth');

// @route   POST /api/tracker
// @desc    Add new job application
// @access  Private
router.post(
  '/',
  protect,
  [
    body('company').trim().notEmpty().withMessage('Company name is required'),
    body('role').trim().notEmpty().withMessage('Role is required'),
    body('status')
      .optional()
      .isIn(['Applied', 'Interview', 'Rejected', 'Selected', 'Pending'])
      .withMessage('Invalid status')
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { company, role, status, notes } = req.body;

    try {
      const application = await Application.create({
        userId: req.user.id,
        company,
        role,
        status: status || 'Applied',
        notes
      });

      res.status(201).json({
        success: true,
        data: application
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }
  }
);

// @route   GET /api/tracker
// @desc    Get all user's job applications
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const { status, sort = '-applicationDate' } = req.query;

    // Build query
    const query = { userId: req.user.id };
    if (status) {
      query.status = status;
    }

    const applications = await Application.find(query).sort(sort);

    // Calculate statistics
    const stats = {
      total: applications.length,
      applied: applications.filter(app => app.status === 'Applied').length,
      interview: applications.filter(app => app.status === 'Interview').length,
      rejected: applications.filter(app => app.status === 'Rejected').length,
      selected: applications.filter(app => app.status === 'Selected').length,
      pending: applications.filter(app => app.status === 'Pending').length
    };

    res.json({
      success: true,
      count: applications.length,
      stats,
      data: applications
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   GET /api/tracker/:id
// @desc    Get single job application
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const application = await Application.findOne({
      _id: req.params.id,
      userId: req.user.id
    });

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found'
      });
    }

    res.json({
      success: true,
      data: application
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   PUT /api/tracker/:id
// @desc    Update job application
// @access  Private
router.put('/:id', protect, async (req, res) => {
  try {
    let application = await Application.findOne({
      _id: req.params.id,
      userId: req.user.id
    });

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found'
      });
    }

    const { company, role, status, notes } = req.body;

    // Update fields if provided
    if (company) application.company = company;
    if (role) application.role = role;
    if (status) application.status = status;
    if (notes !== undefined) application.notes = notes;

    await application.save();

    res.json({
      success: true,
      data: application
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   DELETE /api/tracker/:id
// @desc    Delete job application
// @access  Private
router.delete('/:id', protect, async (req, res) => {
  try {
    const application = await Application.findOne({
      _id: req.params.id,
      userId: req.user.id
    });

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found'
      });
    }

    await application.deleteOne();

    res.json({
      success: true,
      message: 'Application deleted successfully'
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   GET /api/tracker/stats/overview
// @desc    Get application statistics overview
// @access  Private
router.get('/stats/overview', protect, async (req, res) => {
  try {
    const applications = await Application.find({ userId: req.user.id });

    const stats = {
      total: applications.length,
      byStatus: {
        applied: applications.filter(app => app.status === 'Applied').length,
        interview: applications.filter(app => app.status === 'Interview').length,
        rejected: applications.filter(app => app.status === 'Rejected').length,
        selected: applications.filter(app => app.status === 'Selected').length,
        pending: applications.filter(app => app.status === 'Pending').length
      },
      recentApplications: applications
        .sort((a, b) => b.applicationDate - a.applicationDate)
        .slice(0, 5)
        .map(app => ({
          company: app.company,
          role: app.role,
          status: app.status,
          date: app.applicationDate
        }))
    };

    res.json({
      success: true,
      data: stats
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

module.exports = router;
