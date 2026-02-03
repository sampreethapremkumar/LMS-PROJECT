const express = require('express');
const { protect, authorize } = require('../middleware/authMiddleware');
const {
  getPerformance,
  getAppraisal,
  updatePerformance
} = require('../controllers/performanceController');

const router = express.Router();

// All performance routes require authentication and teacher role
router.use(protect);
router.use(authorize('teacher'));

// Get performance data
router.get('/', getPerformance);

// Get appraisal data
router.get('/appraisal', getAppraisal);

// Update performance data (internal/admin use)
router.post('/', updatePerformance);

module.exports = router;
