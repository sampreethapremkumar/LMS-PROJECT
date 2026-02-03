const mongoose = require('mongoose');

const performanceSchema = new mongoose.Schema({
  teacher: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  semester: {
    type: String,
    required: true
  },
  academicYear: {
    type: String,
    required: true
  },
  lmsUsage: {
    loginCount: { type: Number, default: 0 },
    contentUploads: { type: Number, default: 0 },
    studentInteractions: { type: Number, default: 0 },
    assignmentCreations: { type: Number, default: 0 },
    quizCreations: { type: Number, default: 0 },
    overallScore: { type: Number, default: 0 }
  },
  studentFeedback: {
    averageRating: { type: Number, default: 0 },
    totalReviews: { type: Number, default: 0 },
    feedbackScore: { type: Number, default: 0 }
  },
  courseEngagement: {
    activeCourses: { type: Number, default: 0 },
    totalStudents: { type: Number, default: 0 },
    averageCompletion: { type: Number, default: 0 },
    engagementScore: { type: Number, default: 0 }
  },
  innovationScore: {
    type: Number,
    default: 0
  },
  totalPerformanceScore: {
    type: Number,
    default: 0
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Compound index to ensure one performance record per teacher per semester
performanceSchema.index({ teacher: 1, semester: 1, academicYear: 1 }, { unique: true });

module.exports = mongoose.model('Performance', performanceSchema);
