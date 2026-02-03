const express = require('express');
const { protect, authorize } = require('../middleware/authMiddleware');
const {
  getDashboardStats,
  getTeachers,
  createTeacher,
  deleteTeacher,
  getStudents,
  createStudent,
  deleteStudent,
  getCourses,
  createCourse,
  deleteCourse,
  publishCourse,
  approveCourse,
  getAppraisals,
  importUsers,
  getPendingUsers,
  approveUser,
  rejectUser,
  getTeacherStudentPerformance,
  submitTeacherAppraisal
} = require('../controllers/adminController');

const router = express.Router();

// All admin routes require authentication and admin role
router.use(protect);
router.use(authorize('admin'));

// Dashboard
router.get('/dashboard', getDashboardStats);

// Teachers Management
router.get('/teachers', getTeachers);
router.post('/teachers', createTeacher);
router.delete('/teachers/:id', deleteTeacher);

// Students Management
router.get('/students', getStudents);
router.post('/students', createStudent);
router.delete('/students/:id', deleteStudent);

// Courses Management
router.get('/courses', getCourses);
router.post('/courses', createCourse);
router.delete('/courses/:id', deleteCourse);
router.put('/courses/:id/publish', publishCourse);
router.put('/courses/:id/approve', approveCourse);

// Appraisals
router.get('/appraisals', getAppraisals);

// Import Users
router.post('/import-users', importUsers);

// User Verification
router.get('/pending-users', getPendingUsers);
router.put('/approve-user/:id', approveUser);
router.delete('/reject-user/:id', rejectUser);

// Teacher Appraisals
router.get('/teacher-student-performance/:id', getTeacherStudentPerformance);
router.post('/teacher-appraisal/:id', submitTeacherAppraisal);

module.exports = router;
