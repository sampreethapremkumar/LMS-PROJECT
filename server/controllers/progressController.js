const Progress = require('../models/Progress');
const Enrollment = require('../models/Enrollment');

// Update lesson completion
const completeLesson = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { lessonId } = req.body;
    const studentId = req.user.id;
    
    // Check if enrolled
    const enrollment = await Enrollment.findOne({ studentId, courseId });
    if (!enrollment) {
      return res.status(403).json({
        success: false,
        message: 'Not enrolled in this course'
      });
    }
    
    // Get or create progress record
    let progress = await Progress.findOne({ studentId, courseId });
    if (!progress) {
      progress = new Progress({ studentId, courseId });
    }
    
    // Check if lesson already completed
    const existingLesson = progress.completedLessons.find(
      l => l.lessonId === lessonId
    );
    
    if (!existingLesson) {
      progress.completedLessons.push({
        lessonId,
        completedAt: new Date()
      });
    }
    
    // Update overall progress (mock calculation)
    progress.overallProgress = Math.min(100, (progress.completedLessons.length * 10));
    
    // Update learning streak
    const today = new Date();
    const lastAccessed = progress.lastAccessed;
    const daysDiff = Math.floor((today - lastAccessed) / (1000 * 60 * 60 * 24));
    
    if (daysDiff === 1) {
      progress.learningStreak += 1;
    } else if (daysDiff > 1) {
      progress.learningStreak = 1;
    }
    
    progress.lastAccessed = new Date();
    await progress.save();
    
    res.json({
      success: true,
      message: 'Lesson marked as complete',
      data: progress
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get course progress
const getCourseProgress = async (req, res) => {
  try {
    const { courseId } = req.params;
    const studentId = req.user.id;
    
    const progress = await Progress.findOne({ studentId, courseId });
    
    if (!progress) {
      return res.json({
        success: true,
        data: {
          overallProgress: 0,
          completedLessons: [],
          completedAssignments: [],
          learningStreak: 0
        }
      });
    }
    
    res.json({
      success: true,
      data: progress
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Update learning streak
const updateLearningStreak = async (req, res) => {
  try {
    const studentId = req.user.id;
    
    const progressRecords = await Progress.find({ studentId });
    
    progressRecords.forEach(progress => {
      const today = new Date();
      const lastAccessed = progress.lastAccessed;
      const daysDiff = Math.floor((today - lastAccessed) / (1000 * 60 * 60 * 24));
      
      if (daysDiff === 1) {
        progress.learningStreak += 1;
      } else if (daysDiff > 1) {
        progress.learningStreak = 1;
      }
      
      progress.lastAccessed = new Date();
    });
    
    await Promise.all(progressRecords.map(p => p.save()));
    
    res.json({
      success: true,
      message: 'Learning streak updated'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = {
  completeLesson,
  getCourseProgress,
  updateLearningStreak
};
