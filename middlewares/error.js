const mongoose = require('mongoose');
const config = require('../config/config');
const httpStatus = require('http-status');
const { ApiError } = require('../utils/ApiError');
const logger = require('../config/logger');

const errorConverter = (err, req, res, next) => {
  let error = err;
  if (!(error instanceof ApiError)) {
    const statusCode =
      error.statusCode || error instanceof mongoose.Error
        ? httpStatus.BAD_REQUEST
        : httpStatus.INTERNAL_SERVER_ERROR;
    const message = error.message || httpStatus[statusCode];
    error = new ApiError(statusCode, message, false, error.stack);
  }
  next(error);
};

const errorHandler = (err, req, res, next) => {
  let { statusCode, message } = err;
  if (config.env === 'production' && !err.isOperational) {
    statusCode = httpStatus.INTERNAL_SERVER_ERROR;
    message = httpStatus[statusCode];
  }
  const response = {
    error: true,
    code: statusCode,
    message,
    ...(config.env === 'development' && { stack: err.stack }),
  };
  // attach a short message for templates or views
  res.locals.errorMessage = message;

  // Always log the error server-side; include request context for easier debugging
  try {
    logger.error({
      message: err.message,
      statusCode,
      path: req.originalUrl,
      method: req.method,
      ip: req.ip,
      stack: err.stack,
    });
  } catch (loggingErr) {
    // If logger fails, fallback to console to avoid crashing the error handler
     
    console.error('Error logging failed', loggingErr);
  }

  // include validation/errors array when present (backwards compatible)
  if (err.errors) {
    response.errors = err.errors;
  }

  res.status(statusCode).send(response);
  next();
};

module.exports = { errorHandler, errorConverter };
