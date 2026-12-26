/**
 * Wrapper function to catch async errors and pass them to Express error middleware
 * Eliminates the need for try-catch blocks in every async route handler
 * @param {Function} fn - Async function to wrap
 * @returns {Function} Express middleware function
 */
const catchAsync = (fn) => {
  return (req, res, next) => {
    // Execute the async function and catch any errors
    // Pass errors to Express error handling middleware via next()
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

module.exports = catchAsync;