
/**
 * Custom Application Error Class
 * Extends the native Error class to include operational status and status code
 * Used for operational errors that we can anticipate and handle gracefully
 */
class AppError extends Error {
  constructor(message, statusCode) {
    super(message);

    this.statusCode = statusCode;
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
    this.isOperational = true;

    // Capture stack trace (excluding constructor call from stack trace)
    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = AppError;