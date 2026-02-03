const mongoose = require('mongoose');

const appraisalSchema = new mongoose.Schema({
  faculty: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  month: {
    type: String,
    required: true
  },
  year: {
    type: Number,
    required: true
  },
  performanceScore: {
    type: Number,
    required: true,
    min: 0,
    max: 100
  },
  criteria: {
    teaching: {
      score: Number,
      weight: { type: Number, default: 40 }
    },
    research: {
      score: Number,
      weight: { type: Number, default: 30 }
    },
    service: {
      score: Number,
      weight: { type: Number, default: 20 }
    },
    innovation: {
      score: Number,
      weight: { type: Number, default: 10 }
    }
  },
  feedback: {
    strengths: [String],
    improvements: [String],
    comments: String
  },
  incentiveEligible: {
    type: Boolean,
    default: false
  },
  incentiveAmount: {
    type: Number,
    default: 0
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  },
  reviewedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  reviewedAt: Date
}, {
  timestamps: true
});

// Compound index to prevent duplicate appraisals
appraisalSchema.index({ faculty: 1, month: 1, year: 1 }, { unique: true });

module.exports = mongoose.model('Appraisal', appraisalSchema);
