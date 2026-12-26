const express = require('express');
const {
  createQuestion,
  getAllQuestions,
  getAdminQuestions,
  deleteQuestion,
  updateQuestion,
} = require('../controllers/questionController');
const { protect, restrictTo } = require('../middleware/authMiddleware');

const router = express.Router();

/**
 * @route GET /api/questions
 * @description Get all questions
 * @access Public
 */
router.get('/', getAllQuestions);

/**
 * @route POST /api/questions
 * @description Create a new question
 * @access Private
 */
router.post('/', protect, restrictTo('admin'), createQuestion);

/**
 * @route DELETE /api/questions/:id
 * @description Delete a question by ID
 * @access Private
 */
router.delete('/:id', protect, restrictTo('admin'), deleteQuestion);

/**
 * @route PATCH /api/questions/:id
 * @description Update a question by ID
 * @access Private/Admin
 */
router.patch('/:id', protect, restrictTo('admin'), updateQuestion);

/**
 * @route GET /api/questions/admin
 * @description Get all questions (admin only)
 * @access Private/Admin
 */
router.get('/admin', protect, restrictTo('admin'), getAdminQuestions);

module.exports = router;