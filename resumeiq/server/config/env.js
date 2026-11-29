const path = require('path');
const crypto = require('crypto');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

let jwtSecret = process.env.JWT_SECRET;
if (!jwtSecret || jwtSecret.startsWith('change_me')) {
  if (process.env.NODE_ENV === 'production') throw new Error('JWT_SECRET must be set in production.');
  console.warn('[config] JWT_SECRET is not set. Using a temporary secret, so logins reset whenever the server restarts. Run "npm run setup" to fix this.');
  jwtSecret = crypto.randomBytes(32).toString('hex');
}
const key = (process.env.GEMINI_API_KEY || '').trim();

module.exports = {
  port: Number(process.env.PORT) || 5000,
  jwtSecret,
  geminiKey: key && !/^your_|^paste_/i.test(key) ? key : '',
  geminiModel: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  dbPath: process.env.DB_PATH || path.join(__dirname, '..', 'data', 'resumeiq.db'),
};
