const Performance = require('../models/Performance');
const Innovation = require('../models/Innovation');

// Get performance data for a teacher
const getPerformance = async (req, res) => {
  try {
    const teacherId = req.user.id;
    const { semester, academicYear } = req.query;
    
    let query = { teacher: teacherId };
    if (semester) query.semester = semester;
    if (academicYear) query.academicYear = academicYear;
    
    const performance = await Performance.find(query)
      .sort({ createdAt: -1 });
    
    res.json({
      success: true,
      data: performance
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get appraisal data for a teacher
const getAppraisal = async (req, res) => {
  try {
    const teacherId = req.user.id;
    const { semester, academicYear } = req.query;
    
    // Get performance data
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
    
    // Get approved innovations for the period
    const approvedInnovations = await Innovation.find({
      submittedBy: teacherId,
      status: 'approved',
      createdAt: {
        $gte: new Date(`${academicYear}-01-01`),
        $lt: new Date(`${academicYear}-12-31`)
      }
    });
    
    const innovationPoints = approvedInnovations.reduce((sum, inn) => sum + inn.contributionPoints, 0);
    
    const appraisalData = {
      performance,
      approvedInnovations: approvedInnovations.length,
      innovationPoints,
      totalScore: performance.totalPerformanceScore,
      incentiveEligible: performance.totalPerformanceScore >= 75,
      period: { semester, academicYear }
    };
    
    res.json({
      success: true,
      data: appraisalData
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Create or update performance data (internal use)
const updatePerformance = async (req, res) => {
  try {
    const { teacherId, semester, academicYear, performanceData } = req.body;
    
    const existingPerformance = await Performance.findOne({
      teacher: teacherId,
      semester,
      academicYear
    });
    
    if (existingPerformance) {
      // Update existing performance
      const updatedPerformance = await Performance.findOneAndUpdate(
        { teacher: teacherId, semester, academicYear },
        { ...performanceData, lastUpdated: new Date() },
        { new: true }
      );
      
      res.json({
        success: true,
        data: updatedPerformance
      });
    } else {
      // Create new performance record
      const newPerformance = new Performance({
        teacher: teacherId,
        semester,
        academicYear,
        ...performanceData,
        lastUpdated: new Date()
      });
      
      await newPerformance.save();
      
      res.status(201).json({
        success: true,
        data: newPerformance
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = {
  getPerformance,
  getAppraisal,
  updatePerformance
};
