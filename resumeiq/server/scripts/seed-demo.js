const bcrypt = require('bcryptjs');
const User = require('../models/user');
const email = 'demo@resumeiq.dev';
if (User.findByEmail(email)) { console.log('Demo account already exists.'); process.exit(0); }
User.create('Demo Student', email, bcrypt.hashSync('Demo@1234', 12));
console.log('Created demo account  ->  email: demo@resumeiq.dev   password: Demo@1234');
