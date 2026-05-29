const express = require('express');
const {
  getResumes,
  getResumeStats,
  getResumeById,
  createResume,
  updateResume,
  deleteResume,
  duplicateResume,
  getVersionHistory,
  incrementDownloadCount
} = require('../controllers/resumeController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.route('/').get(protect, getResumes).post(protect, createResume);
router.get('/stats/overview', protect, getResumeStats);
router.route('/:id').get(protect, getResumeById).put(protect, updateResume).delete(protect, deleteResume);
router.post('/:id/duplicate', protect, duplicateResume);
router.post('/:id/download', protect, incrementDownloadCount);
router.get('/:id/versions', protect, getVersionHistory);

module.exports = router;
