const express = require('express');
const { register, login, logout, getMe } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

/**
 * @route POST /api/auth/register
 * @description Register a new user
 * @access Public
 */
router.post('/register', register);

/**
 * @route POST /api/auth/login
 * @description Login user
 * @access Public
 */
router.post('/login', login);

/**
 * @route GET /api/auth/logout
 * @description Logout user
 * @access Private
 */
router.get('/logout', logout);

/**
 * @route GET /api/auth/me
 * @description Get current user profile
 * @access Private
 */
router.get('/me', protect, getMe);

module.exports = router;