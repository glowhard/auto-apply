const { logger } = require('../utils/logger');

const notFound = (req, res, next) => {
  if (req.originalUrl === '/favicon.ico') {
    return res.status(204).end(); // no content, no error
  }

  const error = new Error(`Not Found - ${req.originalUrl}`);
  res.status(404);
  next(error);
};

const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || res.statusCode || 500;

  // log error
  logger.error({
    message: err.message,
    stack: process.env.NODE_ENV === 'production' ? '🥞' : err.stack,
  });

  res.status(statusCode).json({
    status: err.status || 'error',
    message: err.message,
    // stack: process.env.NODE_ENV === 'production' ? '🥞' : err.stack,
  });
};

module.exports = {
  notFound,
  errorHandler,
};
