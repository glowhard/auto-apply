require('dotenv').config();
const app = require('./app');
const { logger } = require('./utils/logger');
const connectDB = require('./config/db');

const startServer = () => {
  const port = process.env.PORT || 3000;
  const server = app.listen(port, () => {
    logger.info(`Server running in ${process.env.NODE_ENV} mode on port ${port}`);
  });

  // handle unhandled promise rejections
  process.on('unhandledRejection', (err) => {
    logger.error('UNHANDLED REJECTION! Shutting down...');
    logger.error(err.name, err.message);
    server.close(() => {
      process.exit(1);
    });
  });

  return server;
};

// handle uncaught exceptions\
process.on('uncaughtException', (err) => {
  logger.error('UNCAUGHT EXCEPTION! Shutting down...');
  logger.error(err.name, err.message);
  process.exit(1);
});

// initialize application
const initialize = async () => {
  // await connectDB();
  startServer();
};

initialize();
