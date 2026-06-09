require('dotenv').config();

const env = {
  port: parseInt(process.env.PORT || '4000', 10),
  jwtSecret: process.env.JWT_SECRET || 'dev-secret-change-me',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  dataFile: process.env.DATA_FILE || 'data.json',
  defaultStartingBalance: parseFloat(process.env.DEFAULT_BALANCE || '1000'),
  corsOrigin: process.env.CORS_ORIGIN || '*',
  nodeEnv: process.env.NODE_ENV || 'development',
};

module.exports = env;
