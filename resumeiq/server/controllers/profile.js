const bcrypt = require('bcryptjs');
const db = require('../config/db');
const User = require('../models/user');
const { isEmail, passwordProblem, httpError } = require('../utils/validate');

exports.get = (req, res) => {
  const stats = db.prepare('SELECT (SELECT COUNT(*) FROM resumes WHERE user_id = ?) AS resumes, (SELECT COUNT(*) FROM analyses WHERE user_id = ?) AS analyses').get(req.user.id, req.user.id);
  res.json({ user: User.toPublic(User.findById(req.user.id)), stats });
};

exports.update = async (req, res, next) => {
  try {
    const { fullName, email, currentPassword, newPassword } = req.body || {};
    const user = User.findById(req.user.id);
    const name = typeof fullName === 'string' ? fullName.trim() : user.full_name;
    if (name.length < 2 || name.length > 80) throw httpError(400, 'Please enter your full name (2 to 80 characters).');
    const mail = typeof email === 'string' ? email.trim().toLowerCase() : user.email;
    if (!isEmail(mail)) throw httpError(400, 'Please enter a valid email address.');
    const other = User.findByEmail(mail);
    if (other && other.id !== user.id) throw httpError(409, 'That email is already used by another account.');
    let hash = user.password_hash;
    if (newPassword) {
      if (!currentPassword || !(await bcrypt.compare(currentPassword, user.password_hash))) throw httpError(400, 'Your current password is incorrect.');
      const problem = passwordProblem(newPassword);
      if (problem) throw httpError(400, problem);
      hash = await bcrypt.hash(newPassword, 12);
    }
    db.prepare('UPDATE users SET full_name = ?, email = ?, password_hash = ? WHERE id = ?').run(name, mail, hash, user.id);
    res.json({ user: User.toPublic(User.findById(user.id)) });
  } catch (e) { next(e); }
};
