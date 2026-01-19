const winston = require('winston');
const config = require('./config');
const { format, createLogger, transports } = winston;
const { combine, timestamp, printf, colorize, json } = format;

const devFormat = printf(({ level, message, timestamp, stack }) => {
  return `${timestamp} ${level}: ${stack || message}`;
});

const logger = createLogger({
  level: config.env === 'development' ? 'debug' : 'info',
  format:
    config.env === 'development'
      ? combine(timestamp(), colorize(), devFormat)
      : combine(timestamp(), json()),
  transports: [new transports.Console()],
  exitOnError: false,
});

module.exports = logger;
