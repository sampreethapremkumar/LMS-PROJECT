const Innovation = require('../models/Innovation');

// Get all innovations for a teacher
const getInnovations = async (req, res) => {
  try {
    const teacherId = req.user.id;
    const innovations = await Innovation.find({ submittedBy: teacherId })
      .populate('submittedBy', 'name email')
      .sort({ createdAt: -1 });
    
    res.json({
      success: true,
      data: innovations
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Create new innovation
const createInnovation = async (req, res) => {
  try {
    const innovationData = {
      ...req.body,
      submittedBy: req.user.id,
      status: 'pending'
    };
    
    const innovation = new Innovation(innovationData);
    await innovation.save();
    await innovation.populate('submittedBy', 'name email');
    
    res.status(201).json({
      success: true,
      data: innovation
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get single innovation by ID (teacher's own innovation only)
const getInnovation = async (req, res) => {
  try {
    const { innovationId } = req.params;
    const teacherId = req.user.id;
    
    const innovation = await Innovation.findOne({ 
      _id: innovationId, 
      submittedBy: teacherId 
    }).populate('submittedBy', 'name email');
    
    if (!innovation) {
      return res.status(404).json({
        success: false,
        message: 'Innovation not found or access denied'
      });
    }
    
    res.json({
      success: true,
      data: innovation
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = {
  getInnovations,
  createInnovation,
  getInnovation
};
