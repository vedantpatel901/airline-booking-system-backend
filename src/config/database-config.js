'use strict';

const dotenv = require('dotenv');

dotenv.config();

const environments = ['development', 'test', 'production'];
const env = process.env.NODE_ENV || 'development';

function createConfig(environment) {
  const config = {
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    dialect: 'mysql',
  };

  if (environment === 'production') {
    config.dialectOptions = {
      ssl: {
        minVersion: 'TLSv1.2',
        rejectUnauthorized: true,
      },
    };
  }

  return config;
}

if (!environments.includes(env)) {
  throw new Error(`Unsupported NODE_ENV "${env}".`);
}

const missingVariables = ['DB_USER', 'DB_PASSWORD', 'DB_NAME', 'DB_HOST', 'DB_PORT']
  .filter(name => process.env[name] === undefined);

if (missingVariables.length > 0) {
  throw new Error(`Missing database environment variables: ${missingVariables.join(', ')}.`);
}

if (env === 'production' && !process.env.DB_PASSWORD) {
  throw new Error('DB_PASSWORD must not be empty in production.');
}

if (env === 'production' && process.env.TIDB_ENABLE_SSL !== 'true') {
  throw new Error('TIDB_ENABLE_SSL must be set to "true" in production.');
}

const dbPort = Number(process.env.DB_PORT);
if (!Number.isInteger(dbPort) || dbPort < 1 || dbPort > 65535) {
  throw new Error('DB_PORT must be a valid port number between 1 and 65535.');
}

module.exports = Object.fromEntries(
  environments.map(environment => [environment, createConfig(environment)])
);
