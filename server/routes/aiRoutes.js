const express = require('express');
const {
  generateSummary,
  generateObjective,
  improveProjectDescription,
  suggestSkills,
  reviewResume,
  analyzeResumeScore,
  generateInterviewQuestions,
  suggestImprovements,
  importGithubProjects,
  importLinkedInData,
  importFromPdf
} = require('../controllers/aiController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.post('/summary', protect, generateSummary);
router.post('/objective', protect, generateObjective);
router.post('/improve-project', protect, improveProjectDescription);
router.post('/suggest-skills', protect, suggestSkills);
router.post('/review', protect, reviewResume);
router.post('/score', protect, analyzeResumeScore);
router.post('/interview-questions', protect, generateInterviewQuestions);
router.post('/improvements', protect, suggestImprovements);
router.post('/import-github', protect, importGithubProjects);
router.post('/import-linkedin', protect, importLinkedInData);
router.post('/import-pdf', protect, importFromPdf);

module.exports = router;
