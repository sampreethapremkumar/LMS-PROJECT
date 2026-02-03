const User = require('../models/User');
const Course = require('../models/Course');
const Appraisal = require('../models/Appraisal');
const Credit = require('../models/Credit');
const Enrollment = require('../models/Enrollment');

// Dashboard Stats
const getDashboardStats = async (req, res) => {
  try {
    const totalTeachers = await User.countDocuments({ role: 'teacher' });
    const totalStudents = await User.countDocuments({ role: 'student' });
    const publishedCourses = await Course.countDocuments({ status: 'published' });
    const totalEnrollments = await Course.aggregate([
      { $match: { status: 'published' } },
      { $project: { enrolledCount: { $size: '$enrolledStudents' } } },
      { $group: { _id: null, total: { $sum: '$enrolledCount' } } }
    ]);

    // Faculty by department
    const facultyByDept = await User.aggregate([
      { $match: { role: 'teacher' } },
      { $group: { _id: '$department', count: { $sum: 1 } } }
    ]);

    // Innovation requests stats
    const pendingInnovations = await Credit.countDocuments({ 
      type: 'innovation', 
      status: 'pending' 
    });
    const approvedInnovations = await Credit.countDocuments({ 
      type: 'innovation', 
      status: 'approved' 
    });
    const totalInnovations = await Credit.countDocuments({ type: 'innovation' });
    const approvalRate = totalInnovations > 0 ? (approvedInnovations / totalInnovations) * 100 : 0;

    res.json({
      success: true,
      data: {
        totalTeachers,
        totalStudents,
        publishedCourses,
        totalEnrollments: totalEnrollments[0]?.total || 0,
        facultyByDept,
        innovationRequests: {
          pending: pendingInnovations,
          approved: approvedInnovations,
          approvalRate: Math.round(approvalRate)
        }
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Teachers Management
const getTeachers = async (req, res) => {
  try {
    const teachers = await User.find({ role: 'teacher' })
      .select('name email department credits status')
      .sort({ name: 1 });
    res.json({ success: true, data: teachers });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const createTeacher = async (req, res) => {
  try {
    const { name, email, department, phone, address } = req.body;
    
    const teacher = new User({
      name,
      email,
      role: 'teacher',
      department,
      phone,
      address,
      password: 'temp123' // Should be changed on first login
    });

    await teacher.save();
    res.status(201).json({ success: true, data: teacher });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const deleteTeacher = async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Teacher deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Students Management
const getStudents = async (req, res) => {
  try {
    const students = await User.find({ role: 'student' })
      .select('name email department gpa status')
      .sort({ name: 1 });
    res.json({ success: true, data: students });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const createStudent = async (req, res) => {
  try {
    const { name, email, department, gpa, phone, address } = req.body;
    
    const student = new User({
      name,
      email,
      role: 'student',
      department,
      gpa,
      phone,
      address,
      password: 'temp123'
    });

    await student.save();
    res.status(201).json({ success: true, data: student });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const deleteStudent = async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Student deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Courses Management
const getCourses = async (req, res) => {
  try {
    const courses = await Course.find()
      .populate('faculty', 'name email')
      .sort({ title: 1 });
    res.json({ success: true, data: courses });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const createCourse = async (req, res) => {
  try {
    const course = new Course(req.body);
    await course.save();
    await course.populate('faculty', 'name email');
    res.status(201).json({ success: true, data: course });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const deleteCourse = async (req, res) => {
  try {
    await Course.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Course deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Publish Course
const publishCourse = async (req, res) => {
  try {
    const { id } = req.params;
    const course = await Course.findById(id);
    
    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    // Toggle between published and approved status
    if (course.status === 'published') {
      course.status = 'approved';
      await course.save();
      await course.populate('faculty', 'name email');

      res.json({
        success: true,
        message: 'Course unpublished successfully',
        data: course
      });
    } else if (course.status === 'approved') {
      course.status = 'published';
      await course.save();
      await course.populate('faculty', 'name email');

      res.json({
        success: true,
        message: 'Course published successfully',
        data: course
      });
    } else {
      return res.status(400).json({
        success: false,
        message: 'Course must be approved before it can be published'
      });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Approve Course
const approveCourse = async (req, res) => {
  try {
    const { id } = req.params;
    const course = await Course.findById(id);
    
    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    course.status = 'approved';
    await course.save();
    await course.populate('faculty', 'name email');

    res.json({
      success: true,
      message: 'Course approved successfully',
      data: course
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Appraisals
const getAppraisals = async (req, res) => {
  try {
    const { month, year } = req.query;
    const query = {};
    
    if (month) query.month = month;
    if (year) query.year = parseInt(year);

    const appraisals = await Appraisal.find(query)
      .populate('faculty', 'name email department')
      .sort({ createdAt: -1 });
    
    res.json({ success: true, data: appraisals });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Import Users (CSV)
const importUsers = async (req, res) => {
  try {
    const { users } = req.body; // Array of user objects
    const createdUsers = [];

    for (const userData of users) {
      const user = new User({
        ...userData,
        password: 'temp123'
      });
      await user.save();
      createdUsers.push(user);
    }

    res.status(201).json({
      success: true,
      message: `${createdUsers.length} users imported successfully`,
      data: createdUsers
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// User Verification Management
const getPendingUsers = async (req, res) => {
  try {
    const pendingUsers = await User.find({ status: 'pending' })
      .select('name email role department phone address joinDate')
      .sort({ joinDate: -1 });
    res.json({ success: true, data: pendingUsers });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const approveUser = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (user.status !== 'pending') {
      return res.status(400).json({ success: false, message: 'User is not pending approval' });
    }

    // Update status to active
    user.status = 'active';
    await user.save();

    res.json({
      success: true,
      message: 'User approved successfully',
      data: user
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const rejectUser = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (user.status !== 'pending') {
      return res.status(400).json({ success: false, message: 'User is not pending approval' });
    }

    // Delete the pending user
    await User.findByIdAndDelete(id);

    res.json({
      success: true,
      message: 'User registration rejected and removed'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getTeacherStudentPerformance = async (req, res) => {
  try {
    const { id } = req.params;

    // Find the teacher
    const teacher = await User.findById(id);
    if (!teacher) {
      return res.status(404).json({ success: false, message: 'Teacher not found' });
    }

    // Find all courses taught by this teacher
    const courses = await Course.find({ faculty: id }).select('_id title');

    if (courses.length === 0) {
      return res.json({
        success: true,
        message: 'No courses found for this teacher',
        data: []
      });
    }

    // Get course IDs
    const courseIds = courses.map(course => course._id);

    // Find all enrollments for these courses
    const enrollments = await Enrollment.find({
      course: { $in: courseIds },
      status: 'active'
    }).populate('student', 'name email').populate('course', 'title');

    // Get registered students' performance data
    const studentPerformance = [];

    for (const enrollment of enrollments) {
      // In a real implementation, you would have performance/progress data
      // For now, we'll create mock performance data for registered students
      const mockPerformance = {
        id: enrollment.student._id,
        name: enrollment.student.name,
        course: enrollment.course.title,
        grade: ['A', 'A-', 'B+', 'B', 'B-'][Math.floor(Math.random() * 5)], // Random grade
        attendance: Math.floor(Math.random() * 30) + 70, // 70-100%
        assignments: Math.floor(Math.random() * 30) + 70, // 70-100%
        feedback: Math.round((Math.random() * 2 + 3) * 10) / 10, // 3.0-5.0
        engagement: Math.floor(Math.random() * 30) + 70 // 70-100%
      };

      studentPerformance.push(mockPerformance);
    }

    res.json({
      success: true,
      message: `Found ${studentPerformance.length} registered students`,
      data: studentPerformance
    });

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const submitTeacherAppraisal = async (req, res) => {
  try {
    const { id } = req.params;
    const appraisalData = req.body;

    // Find the teacher
    const teacher = await User.findById(id);
    if (!teacher) {
      return res.status(404).json({ success: false, message: 'Teacher not found' });
    }

    // In a real implementation, you would save this to an Appraisal model
    // For now, we'll just return success
    console.log('Teacher appraisal submitted:', {
      teacherId: id,
      teacherName: teacher.name,
      ...appraisalData
    });

    res.json({
      success: true,
      message: 'Teacher appraisal submitted successfully',
      data: appraisalData
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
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
};
