const express = require('express');
const { protect, authorize } = require('../middleware/authMiddleware');
const {
  getInnovations,
  createInnovation,
  getInnovation
} = require('../controllers/innovationController');

const router = express.Router();

// All innovation routes require authentication and teacher role
router.use(protect);
router.use(authorize('teacher'));

// Get all innovations for teacher
router.get('/', getInnovations);

// Create new innovation
router.post('/', createInnovation);

// Get single innovation
router.get('/:innovationId', getInnovation);

module.exports = router;
