const db = require('../config/db');
const toPublic = (u) => u && { id: u.id, fullName: u.full_name, email: u.email, createdAt: u.created_at };
module.exports = {
  toPublic,
  findByEmail: (email) => db.prepare('SELECT * FROM users WHERE email = ?').get(email),
  findById: (id) => db.prepare('SELECT * FROM users WHERE id = ?').get(id),
  create: (name, email, hash) => db.prepare('INSERT INTO users (full_name, email, password_hash) VALUES (?, ?, ?)').run(name, email, hash).lastInsertRowid,
};
