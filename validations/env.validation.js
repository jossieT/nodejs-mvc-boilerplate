const joi = require('joi');

const envVarSchema = joi
  .object({
    NODE_ENV: joi
      .string()
      .valid('development', 'production', 'test')
      .default('development'),
    DB_CONNECTION: joi.string().required(),
    PORT: joi.number().positive().default(3000),
    JWT_SECRET: joi.string().required(),
    JWT_EXPIRATION_MINUTES: joi.number().default(30),
    JWT_REFRESH_EXPIRATION_DAYS: joi.number().default(30),
    CORS_ORIGIN: joi.string().default('*'),
    MAX_ATTEMPTS_BY_IP_USERNAME: joi.number().default(5),
    MAX_ATTEMPTS_PER_DAY: joi.number().default(1000),
    MAX_ATTEMPTS_PER_EMAIL: joi.number().default(5),
  })
  .unknown(); // Allow other unknown environment variables

module.exports = envVarSchema;
