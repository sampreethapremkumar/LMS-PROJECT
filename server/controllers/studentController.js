const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const Progress = require('../models/Progress');
const Assignment = require('../models/Assignment');

// Get student dashboard data
const getDashboard = async (req, res) => {
  try {
    const studentId = req.user.id;
    
    // Get enrolled courses
    const enrollments = await Enrollment.find({ studentId })
      .populate('courseId')
      .sort({ lastAccessed: -1 });
    
    // Get progress data
    const progressData = await Progress.find({ studentId });
    
    // Get assignments
    const assignments = await Assignment.find({
      courseId: { $in: enrollments.map(e => e.courseId._id) }
    }).populate('courseId');
    
    // Calculate dashboard stats
    const enrolledCourses = enrollments.length;
    const completedCourses = enrollments.filter(e => e.status === 'completed').length;
    const totalProgress = progressData.reduce((sum, p) => sum + p.overallProgress, 0) / (progressData.length || 1);
    const pendingAssignments = assignments.filter(a => {
      const progress = progressData.find(p => p.courseId.toString() === a.courseId._id.toString());
      return !progress || !progress.completedAssignments.some(ca => ca.assignmentId.toString() === a._id.toString());
    }).length;
    
    // Calculate learning streak (mock logic)
    const learningStreak = progressData.length > 0 ? Math.max(...progressData.map(p => p.learningStreak)) : 0;
    
    res.json({
      success: true,
      data: {
        enrolledCourses,
        completedCourses,
        totalProgress: Math.round(totalProgress),
        pendingAssignments,
        learningStreak,
        recentCourses: enrollments.slice(0, 3),
        recentAssignments: assignments.slice(0, 5)
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get student's enrolled courses
const getCourses = async (req, res) => {
  try {
    const studentId = req.user.id;
    
    const enrollments = await Enrollment.find({ studentId })
      .populate('courseId')
      .sort({ enrolledAt: -1 });
    
    res.json({
      success: true,
      data: enrollments
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get course details for student
const getCourseDetails = async (req, res) => {
  try {
    const { courseId } = req.params;
    const studentId = req.user.id;
    
    // Check if student is enrolled
    const enrollment = await Enrollment.findOne({ studentId, courseId });
    if (!enrollment) {
      return res.status(403).json({
        success: false,
        message: 'You are not enrolled in this course'
      });
    }
    
    // Get course details
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }
    
    // Get progress data
    const progress = await Progress.findOne({ studentId, courseId });
    
    res.json({
      success: true,
      data: {
        course,
        enrollment,
        progress
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get student's assignments
const getAssignments = async (req, res) => {
  try {
    const studentId = req.user.id;
    
    // Get enrolled courses
    const enrollments = await Enrollment.find({ studentId });
    const courseIds = enrollments.map(e => e.courseId);
    
    // Get assignments for enrolled courses
    const assignments = await Assignment.find({ courseId: { $in: courseIds } })
      .populate('courseId')
      .sort({ dueDate: 1 });
    
    // Get progress data to check submission status
    const progressData = await Progress.find({ studentId });
    
    // Add submission status to assignments
    const assignmentsWithStatus = assignments.map(assignment => {
      const progress = progressData.find(p => p.courseId.toString() === assignment.courseId._id.toString());
      const submission = progress?.completedAssignments.find(ca => ca.assignmentId.toString() === assignment._id.toString());
      
      return {
        ...assignment.toObject(),
        submissionStatus: submission ? 'submitted' : 'pending',
        submissionDate: submission?.submittedAt,
        score: submission?.score
      };
    });
    
    res.json({
      success: true,
      data: assignmentsWithStatus
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Submit assignment
const submitAssignment = async (req, res) => {
  try {
    const { assignmentId } = req.params;
    const studentId = req.user.id;
    const { submissionText, attachments } = req.body;
    
    // Get assignment details
    const assignment = await Assignment.findById(assignmentId);
    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: 'Assignment not found'
      });
    }
    
    // Check if student is enrolled in the course
    const enrollment = await Enrollment.findOne({ studentId, courseId: assignment.courseId });
    if (!enrollment) {
      return res.status(403).json({
        success: false,
        message: 'You are not enrolled in this course'
      });
    }
    
    // Get or create progress record
    let progress = await Progress.findOne({ studentId, courseId: assignment.courseId });
    if (!progress) {
      progress = new Progress({ studentId, courseId: assignment.courseId });
    }
    
    // Add or update assignment submission
    const existingSubmission = progress.completedAssignments.findIndex(
      ca => ca.assignmentId.toString() === assignmentId
    );
    
    const submissionData = {
      assignmentId,
      submittedAt: new Date(),
      submissionText,
      attachments: attachments || []
    };
    
    if (existingSubmission >= 0) {
      progress.completedAssignments[existingSubmission] = submissionData;
    } else {
      progress.completedAssignments.push(submissionData);
    }
    
    progress.lastAccessed = new Date();
    await progress.save();
    
    res.json({
      success: true,
      message: 'Assignment submitted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get student progress
const getProgress = async (req, res) => {
  try {
    const studentId = req.user.id;
    
    const progressData = await Progress.find({ studentId })
      .populate('courseId')
      .sort({ lastAccessed: -1 });
    
    // Calculate overall stats
    const totalCourses = progressData.length;
    const avgProgress = progressData.reduce((sum, p) => sum + p.overallProgress, 0) / (totalCourses || 1);
    const totalAssignments = progressData.reduce((sum, p) => sum + p.completedAssignments.length, 0);
    const avgStreak = progressData.reduce((sum, p) => sum + p.learningStreak, 0) / (totalCourses || 1);
    
    res.json({
      success: true,
      data: {
        progressData,
        stats: {
          totalCourses,
          avgProgress: Math.round(avgProgress),
          totalAssignments,
          avgStreak: Math.round(avgStreak)
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = {
  getDashboard,
  getCourses,
  getCourseDetails,
  getAssignments,
  submitAssignment,
  getProgress
};
