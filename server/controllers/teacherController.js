const User = require('../models/User');
const Course = require('../models/Course');
const Assignment = require('../models/Assignment');
const Innovation = require('../models/Innovation');
const Performance = require('../models/Performance');

// Get teacher dashboard stats
const getDashboardStats = async (req, res) => {
  try {
    const teacherId = req.user.id;

    // Get teacher's courses
    const totalCourses = await Course.countDocuments({ faculty: teacherId });
    const pendingCourses = await Course.countDocuments({
      faculty: teacherId,
      status: 'pending'
    });
    
    // Get assignments
    const totalAssignments = await Assignment.countDocuments({ teacher: teacherId });
    const publishedAssignments = await Assignment.countDocuments({ 
      teacher: teacherId, 
      status: 'published' 
    });
    
    // Get innovations
    const totalInnovations = await Innovation.countDocuments({ submittedBy: teacherId });
    const pendingInnovations = await Innovation.countDocuments({ 
      submittedBy: teacherId, 
      status: 'pending' 
    });
    
    // Get performance data
    const performance = await Performance.findOne({ 
      teacher: teacherId 
    }).sort({ createdAt: -1 });
    
    // Get appraisal eligibility
    const isIncentiveEligible = performance ? 
      performance.totalPerformanceScore >= 75 : false;

    res.json({
      success: true,
      data: {
        totalCourses,
        pendingCourses,
        totalAssignments,
        publishedAssignments,
        totalInnovations,
        pendingInnovations,
        lmsUsageScore: performance?.lmsUsage?.overallScore || 0,
        studentFeedbackScore: performance?.studentFeedback?.feedbackScore || 0,
        innovationScore: performance?.innovationScore || 0,
        isIncentiveEligible
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get teacher's courses
const getCourses = async (req, res) => {
  try {
    const teacherId = req.user.id;
    const courses = await Course.find({ faculty: teacherId })
      .populate('faculty', 'name email')
      .sort({ createdAt: -1 });

    res.json({ success: true, data: courses });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Create new course (draft)
const createCourse = async (req, res) => {
  try {
    console.log('Creating course for user:', req.user);
    console.log('Request body:', req.body);

    const teacherId = req.user.id;
    const courseData = {
      title: req.body.title,
      description: req.body.description,
      code: req.body.code || `COURSE_${Date.now()}`, // Generate code if not provided
      credits: 3, // Default credits, admin can change later
      department: req.body.department,
      faculty: teacherId, // Use faculty field as per model
      status: 'draft',
      regulation: req.body.regulation,
      lmsComponents: req.body.lmsComponents || [],
      innovationTag: req.body.innovationTag || false
    };

    console.log('Course data to save:', courseData);

    const course = new Course(courseData);
    console.log('Course object created');

    await course.save();
    console.log('Course saved to database');

    await course.populate('faculty', 'name email');
    console.log('Course populated successfully');

    res.status(201).json({ success: true, data: course });
  } catch (error) {
    console.error('Course creation error:', error);
    console.error('Error details:', error.errors);
    res.status(500).json({
      success: false,
      message: error.message,
      details: error.errors
    });
  }
};

// Update course
const updateCourse = async (req, res) => {
  try {
    const teacherId = req.user.id;
    const { id } = req.params;

    const course = await Course.findOne({ _id: id, faculty: teacherId });
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found or access denied'
      });
    }

    // Teachers can only update draft courses
    if (course.status !== 'draft') {
      return res.status(403).json({
        success: false,
        message: 'Cannot update course after submission'
      });
    }

    Object.assign(course, req.body);
    course.status = 'draft'; // Keep as draft
    await course.save();
    await course.populate('faculty', 'name email');

    res.json({ success: true, data: course });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Submit course for approval
const submitCourse = async (req, res) => {
  try {
    const teacherId = req.user.id;
    const { id } = req.params;

    const course = await Course.findOne({ _id: id, faculty: teacherId });
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found or access denied'
      });
    }

    course.status = 'pending';
    await course.save();

    res.json({
      success: true,
      message: 'Course submitted for approval'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get teacher's assignments
const getAssignments = async (req, res) => {
  try {
    const teacherId = req.user.id;
    const { courseId } = req.query;
    
    let query = { teacher: teacherId };
    if (courseId) {
      query.course = courseId;
    }
    
    const assignments = await Assignment.find(query)
      .populate('course', 'title code')
      .sort({ createdAt: -1 });
    
    res.json({ success: true, data: assignments });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Create assignment
const createAssignment = async (req, res) => {
  try {
    const teacherId = req.user.id;
    const assignmentData = {
      ...req.body,
      teacher: teacherId
    };
    
    const assignment = new Assignment(assignmentData);
    await assignment.save();
    await assignment.populate('course', 'title code');
    
    res.status(201).json({ success: true, data: assignment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get teacher's innovations
const getInnovations = async (req, res) => {
  try {
    const teacherId = req.user.id;
    const innovations = await Innovation.find({ submittedBy: teacherId })
      .populate('submittedBy', 'name email')
      .sort({ createdAt: -1 });
    
    res.json({ success: true, data: innovations });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Create innovation
const createInnovation = async (req, res) => {
  try {
    const teacherId = req.user.id;
    const innovationData = {
      ...req.body,
      submittedBy: teacherId
    };
    
    const innovation = new Innovation(innovationData);
    await innovation.save();
    await innovation.populate('submittedBy', 'name email');
    
    res.status(201).json({ success: true, data: innovation });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get performance data
const getPerformance = async (req, res) => {
  try {
    const teacherId = req.user.id;
    const { semester, academicYear } = req.query;
    
    let query = { teacher: teacherId };
    if (semester) query.semester = semester;
    if (academicYear) query.academicYear = academicYear;
    
    const performance = await Performance.find(query)
      .sort({ createdAt: -1 });
    
    res.json({ success: true, data: performance });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get appraisal data
const getAppraisal = async (req, res) => {
  try {
    const teacherId = req.user.id;
    const { semester, academicYear } = req.query;
    
    // Get performance data for appraisal calculation
    const performance = await Performance.findOne({ 
      teacher: teacherId,
      semester,
      academicYear 
    });
    
    if (!performance) {
      return res.json({ 
        success: true, 
        data: { 
          message: 'No performance data available for this period' 
        } 
      });
    }
    
    // Get approved innovations for appraisal
    const approvedInnovations = await Innovation.find({
      submittedBy: teacherId,
      status: 'approved',
      createdAt: {
        $gte: new Date(`${academicYear}-01-01`),
        $lt: new Date(`${academicYear}-12-31`)
      }
    });
    
    const appraisalData = {
      performance,
      approvedInnovations: approvedInnovations.length,
      innovationPoints: approvedInnovations.reduce((sum, inn) => sum + inn.contributionPoints, 0),
      totalScore: performance.totalPerformanceScore,
      incentiveEligible: performance.totalPerformanceScore >= 75,
      period: { semester, academicYear }
    };
    
    res.json({ success: true, data: appraisalData });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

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

module.exports = {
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
};
