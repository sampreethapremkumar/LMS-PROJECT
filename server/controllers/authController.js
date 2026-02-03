const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const Teacher = require('../models/Teacher');
const Student = require('../models/Student');
const User = require('../models/User');

// Register Controller
const register = async (req, res) => {
  try {
    const { name, email, password, role, department, phone, address } = req.body;

    // Validate input
    if (!name || !email || !password || !role || !department) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields'
      });
    }

    // Validate role
    if (!['teacher', 'student'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid role. Must be teacher or student'
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User with this email already exists'
      });
    }

    // Create new user with pending status
    const user = new User({
      name,
      email,
      password,
      role,
      department,
      phone,
      address,
      status: 'pending'
    });

    await user.save();

    res.status(201).json({
      success: true,
      message: 'Registration successful. Your account is pending admin approval.'
    });

  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// Generate JWT Token
const generateToken = (id, email, role) => {
  return jwt.sign(
    { id, email, role },
    process.env.JWT_SECRET,
    { expiresIn: '24h' }
  );
};

// Login Controller
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    console.log('Login attempt:', { email, password: '***' });

    // Validate input
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password'
      });
    }

    let user = null;
    let userRole = null;

    // Check Admin collection first
    console.log('Checking Admin collection...');
    user = await Admin.findOne({ email });
    if (user) {
      userRole = 'admin';
      console.log('Found user in Admin collection');
    }

    // If not found in Admin, check Teacher
    if (!user) {
      console.log('Checking Teacher collection...');
      user = await Teacher.findOne({ email });
      if (user) {
        userRole = 'teacher';
        console.log('Found user in Teacher collection');
      }
    }

    // If not found in Teacher, check Student
    if (!user) {
      console.log('Checking Student collection...');
      user = await Student.findOne({ email });
      if (user) {
        userRole = 'student';
        console.log('Found user in Student collection');
      }
    }

    // If user not found in any collection, check User collection
    if (!user) {
      console.log('Checking User collection...');
      user = await User.findOne({ email });
      if (user) {
        userRole = user.role;
        console.log('Found user in User collection');
      }
    }

    // If user not found in any collection
    if (!user) {
      console.log('User not found in any collection');
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Check if user is pending approval
    if (user.status === 'pending') {
      return res.status(403).json({
        success: false,
        message: 'Your account is pending admin approval. Please wait for approval before logging in.'
      });
    }

    // Check if user is inactive
    if (user.status === 'inactive') {
      return res.status(403).json({
        success: false,
        message: 'Your account has been deactivated. Please contact admin.'
      });
    }

    console.log('User found, comparing password...');
    // Compare password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      console.log('Password comparison failed');
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    console.log('Password valid, generating token...');
    // Generate token
    const token = generateToken(user._id, user.email, userRole);

    // Send response
    res.status(200).json({
      success: true,
      token,
      role: userRole,
      email: user.email,
      message: 'Login successful'
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

module.exports = {
  register,
  login
};
