const express = require('express');
const { protect, authorize } = require('../middleware/authMiddleware');
const {
  completeLesson,
  getCourseProgress,
  updateLearningStreak
} = require('../controllers/progressController');

const router = express.Router();

// All progress routes require authentication and student role
router.use(protect);
router.use(authorize('student'));

// Progress
router.post('/course/:courseId/complete-lesson', completeLesson);
router.get('/course/:courseId', getCourseProgress);
router.put('/streak', updateLearningStreak);

module.exports = router;
