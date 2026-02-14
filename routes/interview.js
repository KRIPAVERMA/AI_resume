const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const Interview = require('../models/Interview');
const { protect } = require('../middleware/auth');
const { generateInterviewQuestion, generateResumeBasedInterviewQuestion, evaluateAnswer } = require('../utils/gemini');
const Resume = require('../models/Resume');

// @route   POST /api/interview/resume-question
// @desc    Get AI-generated interview question based on user's resume
// @access  Private
router.post(
  '/resume-question',
  protect,
  [
    body('role')
      .isIn(['Frontend', 'Backend', 'Fullstack', 'ML', 'DevOps', 'Mobile'])
      .withMessage('Invalid role'),
    body('difficulty')
      .isIn(['Easy', 'Medium', 'Hard'])
      .withMessage('Invalid difficulty level')
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { role, difficulty } = req.body;

    try {
      // Fetch user's latest resume
      const resume = await Resume.findOne({ userId: req.user.id }).sort({ createdAt: -1 });

      if (!resume || !resume.resumeText) {
        return res.status(400).json({
          success: false,
          message: 'No resume found. Please upload your resume first in the ATS Checker section.'
        });
      }

      const question = await generateResumeBasedInterviewQuestion(resume.resumeText, role, difficulty);

      res.json({
        success: true,
        data: {
          role,
          difficulty,
          question,
          resumeBased: true
        }
      });
    } catch (err) {
      console.error('Resume question generation error:', err);
      res.status(500).json({
        success: false,
        message: 'Error generating resume-based question'
      });
    }
  }
);

// @route   POST /api/interview/question
// @desc    Get AI-generated interview question
// @access  Private
router.post(
  '/question',
  protect,
  [
    body('role')
      .isIn(['Frontend', 'Backend', 'Fullstack', 'ML', 'DevOps', 'Mobile'])
      .withMessage('Invalid role'),
    body('difficulty')
      .isIn(['Easy', 'Medium', 'Hard'])
      .withMessage('Invalid difficulty level')
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { role, difficulty } = req.body;

    try {
      const question = await generateInterviewQuestion(role, difficulty);

      res.json({
        success: true,
        data: {
          role,
          difficulty,
          question
        }
      });
    } catch (err) {
      console.error('Question generation error:', err);
      res.status(500).json({
        success: false,
        message: 'Error generating question'
      });
    }
  }
);

// @route   POST /api/interview/submit
// @desc    Submit answer and get AI feedback
// @access  Private
router.post(
  '/submit',
  protect,
  [
    body('role').notEmpty().withMessage('Role is required'),
    body('difficulty').notEmpty().withMessage('Difficulty is required'),
    body('question').notEmpty().withMessage('Question is required'),
    body('answer').notEmpty().withMessage('Answer is required')
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { role, difficulty, question, answer } = req.body;

    try {
      // Get AI evaluation
      const evaluation = await evaluateAnswer(role, difficulty, question, answer);

      // Save interview to database
      const interview = await Interview.create({
        userId: req.user.id,
        role,
        difficulty,
        question,
        userAnswer: answer,
        aiFeedback: evaluation.feedback,
        score: evaluation.score,
        strengths: evaluation.strengths,
        improvements: evaluation.improvements
      });

      res.status(201).json({
        success: true,
        data: {
          id: interview._id,
          score: interview.score,
          feedback: interview.aiFeedback,
          strengths: interview.strengths,
          improvements: interview.improvements,
          createdAt: interview.createdAt
        }
      });
    } catch (err) {
      console.error('Answer evaluation error:', err);
      res.status(500).json({
        success: false,
        message: 'Error evaluating answer'
      });
    }
  }
);

// @route   GET /api/interview/history
// @desc    Get user's interview history
// @access  Private
router.get('/history', protect, async (req, res) => {
  try {
    const { limit = 20, role, difficulty } = req.query;

    // Build query
    const query = { userId: req.user.id };
    if (role) query.role = role;
    if (difficulty) query.difficulty = difficulty;

    const interviews = await Interview.find(query)
      .sort({ createdAt: -1 })
      .limit(parseInt(limit));

    // Calculate average score
    const avgScore = interviews.length > 0
      ? interviews.reduce((sum, int) => sum + int.score, 0) / interviews.length
      : 0;

    res.json({
      success: true,
      count: interviews.length,
      averageScore: Math.round(avgScore),
      data: interviews
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   GET /api/interview/stats
// @desc    Get interview statistics
// @access  Private
router.get('/stats', protect, async (req, res) => {
  try {
    const interviews = await Interview.find({ userId: req.user.id });

    if (interviews.length === 0) {
      return res.json({
        success: true,
        data: {
          totalInterviews: 0,
          averageScore: 0,
          byRole: {},
          byDifficulty: {},
          recentTrend: []
        }
      });
    }

    // Calculate statistics
    const totalInterviews = interviews.length;
    const averageScore = Math.round(
      interviews.reduce((sum, int) => sum + int.score, 0) / totalInterviews
    );

    // Group by role
    const byRole = interviews.reduce((acc, int) => {
      if (!acc[int.role]) {
        acc[int.role] = { count: 0, avgScore: 0, totalScore: 0 };
      }
      acc[int.role].count++;
      acc[int.role].totalScore += int.score;
      acc[int.role].avgScore = Math.round(acc[int.role].totalScore / acc[int.role].count);
      return acc;
    }, {});

    // Group by difficulty
    const byDifficulty = interviews.reduce((acc, int) => {
      if (!acc[int.difficulty]) {
        acc[int.difficulty] = { count: 0, avgScore: 0, totalScore: 0 };
      }
      acc[int.difficulty].count++;
      acc[int.difficulty].totalScore += int.score;
      acc[int.difficulty].avgScore = Math.round(acc[int.difficulty].totalScore / acc[int.difficulty].count);
      return acc;
    }, {});

    // Recent trend (last 10 interviews)
    const recentTrend = interviews
      .slice(0, 10)
      .reverse()
      .map(int => ({
        date: int.createdAt,
        score: int.score
      }));

    res.json({
      success: true,
      data: {
        totalInterviews,
        averageScore,
        byRole,
        byDifficulty,
        recentTrend
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   GET /api/interview/:id
// @desc    Get single interview
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const interview = await Interview.findOne({
      _id: req.params.id,
      userId: req.user.id
    });

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: 'Interview not found'
      });
    }

    res.json({
      success: true,
      data: interview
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
