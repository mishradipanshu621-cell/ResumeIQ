const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/user');
const { jwtSecret } = require('../config/env');
const { isEmail, passwordProblem, httpError } = require('../utils/validate');

const sign = (id) => jwt.sign({ id }, jwtSecret, { expiresIn: '7d' });

exports.register = async (req, res, next) => {
  try {
    const { fullName, email, password, confirmPassword } = req.body || {};
    const name = typeof fullName === 'string' ? fullName.trim() : '';
    if (name.length < 2 || name.length > 80) throw httpError(400, 'Please enter your full name (2 to 80 characters).');
    if (!isEmail(email)) throw httpError(400, 'Please enter a valid email address.');
    const pwProblem = passwordProblem(password);
    if (pwProblem) throw httpError(400, pwProblem);
    if (confirmPassword !== undefined && confirmPassword !== password) throw httpError(400, 'Passwords do not match.');
    const mail = email.trim().toLowerCase();
    if (User.findByEmail(mail)) throw httpError(409, 'An account with this email already exists. Try logging in.');
    const id = User.create(name, mail, await bcrypt.hash(password, 12));
    res.status(201).json({ token: sign(id), user: User.toPublic(User.findById(id)) });
  } catch (e) { next(e); }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    if (!isEmail(email) || typeof password !== 'string' || !password) throw httpError(400, 'Enter your email and password.');
    const user = User.findByEmail(email.trim().toLowerCase());
    // Same message for unknown email and wrong password so accounts cannot be probed.
    if (!user || !(await bcrypt.compare(password, user.password_hash))) throw httpError(401, 'Incorrect email or password.');
    res.json({ token: sign(user.id), user: User.toPublic(user) });
  } catch (e) { next(e); }
};

exports.me = (req, res) => res.json({ user: User.toPublic(User.findById(req.user.id)) });
