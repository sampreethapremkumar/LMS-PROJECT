const express = require('express');
const { protect, authorize } = require('../middleware/authMiddleware');
const {
  getDashboard,
  getCourses,
  getCourseDetails,
  getAssignments,
  submitAssignment,
  getProgress
} = require('../controllers/studentController');

const router = express.Router();

// All student routes require authentication and student role
router.use(protect);
router.use(authorize('student'));

// Dashboard
router.get('/dashboard', getDashboard);

// Courses
router.get('/courses', getCourses);
router.get('/course/:id', getCourseDetails);

// Assignments
router.get('/assignments', getAssignments);
router.post('/assignment/:id/submit', submitAssignment);

// Progress
router.get('/progress', getProgress);

module.exports = router;
