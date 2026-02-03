const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  role: {
    type: String,
    enum: ['admin', 'teacher', 'student'],
    required: true
  },
  department: {
    type: String,
    required: true
  },
  courseCode: {
    type: String,
    required: function() {
      return this.role === 'student';
    }
  },
  status: {
    type: String,
    enum: ['active', 'inactive', 'pending'],
    default: 'active'
  },
  // Teacher specific fields
  credits: {
    type: Number,
    default: 0
  },
  // Student specific fields
  gpa: {
    type: Number,
    min: 0,
    max: 4.0
  },
  program: {
    type: String,
    enum: ['UG', 'PG', 'PhD']
  },
  semester: {
    type: Number,
    min: 1,
    max: 10
  },
  // Common fields
  phone: String,
  address: String,
  joinDate: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) {
    return next();
  }
  
  // Check if password is already hashed (starts with $2a$, $2b$, etc.)
  if (this.password.startsWith('$2')) {
    return next(); // Password is already hashed
  }
  
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
