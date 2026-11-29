const db = require('../config/db');
const { dbPath } = require('../config/env');
const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'").all().map((t) => t.name);
console.log('Database ready at', dbPath);
console.log('Tables:', tables.join(', '));
