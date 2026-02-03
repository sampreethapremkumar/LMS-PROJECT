const express = require('express');
const { protect, authorize } = require('../middleware/authMiddleware');
const {
  getDashboardStats,
  getCourses,
  createCourse,
  getCourse,
  updateCourse,
  submitCourse,
  getAssignments,
  createAssignment,
  getInnovations,
  createInnovation,
  getPerformance,
  getAppraisal
} = require('../controllers/teacherController');

const router = express.Router();

// All teacher routes require authentication and teacher role
router.use(protect);
router.use(authorize('teacher'));

// Dashboard
router.get('/dashboard', getDashboardStats);

// Courses
router.get('/courses', getCourses);
router.post('/courses', createCourse);
router.get('/courses/:courseId', getCourse);
router.put('/courses/:courseId', updateCourse);
router.post('/courses/:courseId/submit', submitCourse);

// Assignments
router.get('/assignments', getAssignments);
router.post('/assignments', createAssignment);

// Innovations
router.get('/innovations', getInnovations);
router.post('/innovations', createInnovation);

// Performance & Appraisal
router.get('/performance', getPerformance);
router.get('/appraisal', getAppraisal);

module.exports = router;
