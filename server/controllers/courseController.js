const Course = require('../models/Course');
const User = require('../models/User');

// Get single course by ID (teacher's own course only)
const getCourse = async (req, res) => {
  try {
    const { courseId } = req.params;
    const teacherId = req.user.id;
    
    const course = await Course.findOne({ _id: courseId, faculty: teacherId })
      .populate('faculty', 'name email');
    
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found or access denied'
      });
    }
    
    res.json({
      success: true,
      data: course
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get all courses for students (filtered by department and course code)
const getStudentCourses = async (req, res) => {
  try {
    const student = await User.findById(req.user.id);
    
    if (!student || student.role !== 'student') {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }
    
    const courses = await Course.find({
      department: student.department,
      code: student.courseCode,
      status: 'published'
    })
    .populate('faculty', 'name email')
    .populate('enrolledStudents', 'name email');
    
    res.json({
      success: true,
      data: courses
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get all courses for teachers (their own courses)
const getTeacherCourses = async (req, res) => {
  try {
    const teacherId = req.user.id;
    
    const courses = await Course.find({ faculty: teacherId })
      .populate('faculty', 'name email')
      .populate('enrolledStudents', 'name email');
    
    res.json({
      success: true,
      data: courses
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Update course (teacher's own course only, draft status only)
const updateCourse = async (req, res) => {
  try {
    const { courseId } = req.params;
    const teacherId = req.user.id;
    
    const course = await Course.findOne({ _id: courseId, faculty: teacherId });
    
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found or access denied'
      });
    }
    
    if (course.status !== 'draft') {
      return res.status(403).json({
        success: false,
        message: 'Cannot update course after submission'
      });
    }
    
    const updatedCourse = await Course.findByIdAndUpdate(
      courseId,
      { ...req.body, status: 'draft' }, // Keep as draft
      { new: true, runValidators: true }
    ).populate('faculty', 'name email');
    
    res.json({
      success: true,
      data: updatedCourse
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Submit course for approval
const submitCourse = async (req, res) => {
  try {
    const { courseId } = req.params;
    const teacherId = req.user.id;
    
    const course = await Course.findOne({ _id: courseId, faculty: teacherId });
    
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found or access denied'
      });
    }
    
    if (course.status !== 'draft') {
      return res.status(403).json({
        success: false,
        message: 'Course can only be submitted from draft status'
      });
    }
    
    await Course.findByIdAndUpdate(courseId, { status: 'pending' });
    
    res.json({
      success: true,
      message: 'Course submitted for approval'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = {
  getCourse,
  updateCourse,
  submitCourse,
  getStudentCourses,
  getTeacherCourses
};
