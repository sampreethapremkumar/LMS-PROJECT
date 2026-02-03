const express = require('express');
const { protect, authorize } = require('../middleware/authMiddleware');
const {
  getCourse,
  updateCourse,
  submitCourse,
  getStudentCourses,
  getTeacherCourses
} = require('../controllers/courseController');

const router = express.Router();

// Get courses for students (filtered by department and course code)
router.get('/student', protect, authorize('student'), getStudentCourses);

// Get courses for teachers (their own courses)
router.get('/teacher', protect, authorize('teacher'), getTeacherCourses);

// All other course routes require authentication and teacher role
router.use(protect);
router.use(authorize('teacher'));

// Get single course
router.get('/:courseId', getCourse);

// Update course (draft only)
router.put('/:courseId', updateCourse);

// Submit course for approval
router.post('/:courseId/submit', submitCourse);

module.exports = router;
