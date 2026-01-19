const config = require('./config/config');
const http = require('http');
//const bodyParser = require('body-parser');
const express = require('express');
const logger = require('./config/logger');
const loader = require('./loaders');
const { swaggerDocs } = require('./swagger');

const mongoose = require('mongoose');

const exitHandler = async (server) => {
  try {
    if (server) {
      server.close(() => {
        logger.info('HTTP server closed');
      });
    }
    // close mongoose connection
    try {
      await mongoose.connection.close(false);
      logger.info('MongoDB connection closed');
    } catch (e) {
      logger.warn('Error closing MongoDB connection', e.message);
    }
  } catch (err) {
    logger.error('Error during shutdown', err);
  } finally {
    process.exit(1);
  }
};

const unExpectedErrorHandler = (server) => {
  return async function (error) {
    logger.error(error);
    await exitHandler(server);
  };
};

const startServer = async () => {
  const app = express();
  await loader(app);
  const httpServer = http.createServer(app);
  const server = httpServer.listen(config.port, () => {
    logger.info(`server listening on Port ${config.port}`);
  });
  swaggerDocs(app, config.port);
  // Move swaggerDocs outside of the server.listen callback
  process.on('uncaughtException', unExpectedErrorHandler(server));
  process.on('unhandledRejection', unExpectedErrorHandler(server));
  const graceful = async () => {
    logger.info('Signal received: closing server gracefully');
    await exitHandler(server);
  };

  process.on('SIGTERM', graceful);
  process.on('SIGINT', graceful);
};

startServer();
