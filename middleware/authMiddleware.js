const AppError = require('../errorHandler/AppError');
const catchAsync = require('../errorHandler/catchAsync');
const User = require('../models/User');
const jwt = require('jsonwebtoken');

/**
 * Protect routes - verify JWT token
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 */
exports.protect = catchAsync(async (req, res, next) => {
  let token;
  
  // 1) Get token from header or cookie
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  } else if (req.cookies.jwt) {
    token = req.cookies.jwt;
  }
  
  if (!token) {
    return next(new AppError('You are not logged in. Please log in to get access.', 401));
  }
  
  // 2) Verify token
  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  
  // 3) Check if user still exists
  const user = await User.findById(decoded.id);
  if (!user) {
    return next(new AppError('The user belonging to this token no longer exists.', 401));
  }
  
  // 4) Check if user is active
  if (!user.isActive) {
    return next(new AppError('This account has been deactivated.', 401));
  }
  
  // Grant access to protected route
  req.user = user;
  next();
});

/**
 * Restrict access to certain roles
 * @param {...string} roles - Allowed roles
 * @returns {Function} Express middleware
 */
exports.restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(new AppError('You do not have permission to perform this action', 403));
    }
    next();
  };
};