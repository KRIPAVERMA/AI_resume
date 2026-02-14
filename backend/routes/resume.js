const express = require('express');
const router = express.Router();
const multer = require('multer');
const pdfParse = require('pdf-parse');
const Resume = require('../models/Resume');
const { protect } = require('../middleware/auth');
const { analyzeResumeWithAI } = require('../utils/gemini');

// Configure multer for file upload
const storage = multer.memoryStorage();
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed'));
    }
  }
});

// @route   POST /api/resume/upload
// @desc    Upload and analyze resume
// @access  Private
router.post('/upload', protect, upload.single('resume'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a PDF file'
      });
    }

    // Extract text from PDF
    const pdfData = await pdfParse(req.file.buffer);
    const resumeText = pdfData.text;

    if (!resumeText || resumeText.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Could not extract text from PDF'
      });
    }

    // Validate that the PDF is actually a resume
    const textLower = resumeText.toLowerCase();
    const resumeIndicators = [
      'experience', 'education', 'skills', 'projects', 'work',
      'summary', 'objective', 'internship', 'contact', 'email',
      'phone', 'linkedin', 'github', 'university', 'college',
      'degree', 'bachelor', 'master', 'certification', 'achievements',
      'profile', 'technical', 'professional', 'languages', 'references',
      'gpa', 'cgpa', 'resume', 'curriculum vitae', 'cv'
    ];
    const matchedIndicators = resumeIndicators.filter(keyword => textLower.includes(keyword));

    if (matchedIndicators.length < 3) {
      return res.status(400).json({
        success: false,
        message: 'The uploaded file does not appear to be a resume. Please upload a valid resume PDF containing sections like Experience, Education, Skills, Projects, etc.'
      });
    }

    // Analyze resume with AI
    const analysis = await analyzeResumeWithAI(resumeText);

    // Save to database
    const resume = await Resume.create({
      userId: req.user.id,
      resumeText: resumeText.substring(0, 5000), // Store first 5000 chars
      fileName: req.file.originalname,
      atsScore: analysis.atsScore,
      missingKeywords: analysis.missingKeywords,
      suggestions: analysis.suggestions
    });

    res.status(201).json({
      success: true,
      data: {
        id: resume._id,
        fileName: resume.fileName,
        atsScore: resume.atsScore,
        missingKeywords: resume.missingKeywords,
        suggestions: resume.suggestions,
        analysisDate: resume.analysisDate
      }
    });
  } catch (err) {
    console.error('Resume upload error:', err);
    res.status(500).json({
      success: false,
      message: err.message || 'Error processing resume'
    });
  }
});

// @route   GET /api/resume/history
// @desc    Get user's resume analysis history
// @access  Private
router.get('/history', protect, async (req, res) => {
  try {
    const resumes = await Resume.find({ userId: req.user.id })
      .select('-resumeText')
      .sort({ createdAt: -1 })
      .limit(10);

    res.json({
      success: true,
      count: resumes.length,
      data: resumes
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   GET /api/resume/:id
// @desc    Get single resume analysis
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const resume = await Resume.findOne({
      _id: req.params.id,
      userId: req.user.id
    });

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: 'Resume not found'
      });
    }

    res.json({
      success: true,
      data: resume
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   DELETE /api/resume/:id
// @desc    Delete resume analysis
// @access  Private
router.delete('/:id', protect, async (req, res) => {
  try {
    const resume = await Resume.findOne({
      _id: req.params.id,
      userId: req.user.id
    });

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: 'Resume not found'
      });
    }

    await resume.deleteOne();

    res.json({
      success: true,
      message: 'Resume deleted successfully'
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
