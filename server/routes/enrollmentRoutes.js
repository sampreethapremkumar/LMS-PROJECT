const express = require('express');
const { protect, authorize } = require('../middleware/authMiddleware');
const {
  enrollInCourse,
  getAvailableCourses,
  dropCourse
} = require('../controllers/enrollmentController');

const router = express.Router();

// All enrollment routes require authentication and student role
router.use(protect);
router.use(authorize('student'));

// Enrollment
router.post('/enroll/:courseId', enrollInCourse);
router.get('/available-courses', getAvailableCourses);
router.delete('/drop/:courseId', dropCourse);

module.exports = router;
