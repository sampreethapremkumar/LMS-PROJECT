const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const Progress = require('../models/Progress');

// Enroll student in course
const enrollInCourse = async (req, res) => {
  try {
    const { courseId } = req.params;
    const studentId = req.user.id;
    
    // Check if course exists and is published
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }
    
    if (course.status !== 'published') {
      return res.status(400).json({
        success: false,
        message: 'Course is not available for enrollment'
      });
    }
    
    // Check if already enrolled
    const existingEnrollment = await Enrollment.findOne({ studentId, courseId });
    if (existingEnrollment) {
      return res.status(400).json({
        success: false,
        message: 'Already enrolled in this course'
      });
    }
    
    // Create enrollment
    const enrollment = new Enrollment({
      studentId,
      courseId,
      status: 'enrolled'
    });
    
    await enrollment.save();
    
    // Create progress record
    const progress = new Progress({
      studentId,
      courseId,
      overallProgress: 0,
      learningStreak: 0
    });
    
    await progress.save();
    
    res.status(201).json({
      success: true,
      message: 'Successfully enrolled in course',
      data: enrollment
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get available courses for enrollment
const getAvailableCourses = async (req, res) => {
  try {
    const studentId = req.user.id;
    
    // Get student profile to check department and course code
    const student = await req.user.populate('studentProfile');
    
    // Get published courses
    const courses = await Course.find({ status: 'published' })
      .populate('faculty', 'name email')
      .sort({ createdAt: -1 });
    
    // Get student's current enrollments
    const enrollments = await Enrollment.find({ studentId });
    const enrolledCourseIds = enrollments.map(e => e.courseId.toString());
    
    // Filter courses based on student's department and course code
    let availableCourses = courses.filter(course => 
      !enrolledCourseIds.includes(course._id.toString())
    );
    
    // Apply department filtering if student has a department
    if (student.department) {
      availableCourses = availableCourses.filter(course => 
        course.department === student.department
      );
    }
    
    // Apply course code filtering if student has a course code
    if (student.courseCode) {
      availableCourses = availableCourses.filter(course => 
        course.code === student.courseCode
      );
    }
    
    res.json({
      success: true,
      data: availableCourses
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Drop course
const dropCourse = async (req, res) => {
  try {
    const { courseId } = req.params;
    const studentId = req.user.id;
    
    // Check if enrolled
    const enrollment = await Enrollment.findOne({ studentId, courseId });
    if (!enrollment) {
      return res.status(404).json({
        success: false,
        message: 'Not enrolled in this course'
      });
    }
    
    // Update enrollment status
    enrollment.status = 'dropped';
    await enrollment.save();
    
    res.json({
      success: true,
      message: 'Course dropped successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = {
  enrollInCourse,
  getAvailableCourses,
  dropCourse
};
