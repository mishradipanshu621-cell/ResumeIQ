const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const target = path.join(__dirname, '..', '.env');
if (fs.existsSync(target)) { console.log('.env already exists - leaving it unchanged.'); process.exit(0); }
const example = fs.readFileSync(path.join(__dirname, '..', '.env.example'), 'utf8');
fs.writeFileSync(target, example.replace('JWT_SECRET=change_me', 'JWT_SECRET=' + crypto.randomBytes(32).toString('hex')));
console.log('Created server/.env with a fresh JWT secret. Add GEMINI_API_KEY there if you have one.');
