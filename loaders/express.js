const express = require('express');
const blogRouter = require('../routes/blog.router');
const authRouter = require('../routes/auth.route');
const { errorHandler, errorConverter } = require('../middlewares/error');
const { ApiError } = require('../utils/ApiError');
const httpStatus = require('http-status');
const morgan = require('../config/morgan');
const passport = require('passport');
const { jwtStrategy } = require('../config/passport');
const { swaggerDocs } = require('../swagger');
const config = require('../config/config');

//const { xss } = require("express-xss-sanitizer");
const xssClean = require('xss-clean');
const helmet = require('helmet');
const mongoSanitize = require('express-mongo-sanitize');
const cors = require('cors');
const { RateLimiterMemory } = require('rate-limiter-flexible');

//const bodyParser = require('body-parser');

module.exports = async (app) => {
  app.use(morgan.successHandler);
  app.use(morgan.errorHandler);
  app.use(express.json());

  // Basic security headers
  app.use(helmet());
  // apply CSP only if configured
  if (config.cspOptions) {
    app.use(helmet.contentSecurityPolicy(config.cspOptions));
  }

  // sanitize user input
  app.use(xssClean());
  app.use(mongoSanitize());

  // CORS - allow from configured origin or allow all in development
  if (config.env === 'production') {
    const origin = config.corsOrigin || '';
    app.use(cors({ origin, optionsSuccessStatus: 200 }));
    app.options('*', cors({ origin }));
  } else {
    app.use(cors());
    app.options('*', cors());
  }

  // Initialize Swagger
  swaggerDocs(app);

  // Global rate limiter (basic memory store). For production, use redis or other store.
  const rateLimiter = new RateLimiterMemory({ points: 100, duration: 900 }); // 100 requests per 15 minutes
  app.use((req, res, next) => {
    rateLimiter
      .consume(req.ip)
      .then(() => next())
      .catch(() =>
        res
          .status(429)
          .send({ error: true, code: 429, message: 'Too Many Requests' }),
      );
  });

  // Passport middleware
  app.use(passport.initialize());
  passport.use('jwt', jwtStrategy);

  //routes
  app.use(blogRouter);
  app.use(authRouter);
  // Basic health check
  app.get('/health', (req, res) => {
    res
      .status(200)
      .send({ status: 'ok', uptime: process.uptime(), timestamp: Date.now() });
  });
  app.use((req, res, next) => {
    next(new ApiError(httpStatus.NOT_FOUND, 'Not Found'));
  });

  // Passport middleware
  app.use(passport.initialize());
  passport.use('jwt', jwtStrategy);

  // Error handling middlewares
  app.use(errorConverter);
  app.use(errorHandler);

  return app;
};
