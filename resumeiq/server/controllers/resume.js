const db = require('../config/db');
const { extractText } = require('../services/parser');
const { httpError } = require('../utils/validate');

const toJson = (r) => ({ id: r.id, filename: r.filename, uploadedAt: r.uploaded_at, characters: r.chars, analysisCount: r.analysis_count });

exports.upload = async (req, res, next) => {
  try {
    if (!req.file) throw httpError(400, 'Choose a PDF or DOCX file to upload.');
    const filename = req.file.originalname.replace(/[^\w.\- ()]/g, '_').slice(0, 120);
    const text = await extractText(req.file.buffer, req.file.originalname);
    const id = db.prepare('INSERT INTO resumes (user_id, filename, extracted_text) VALUES (?, ?, ?)').run(req.user.id, filename, text).lastInsertRowid;
    const row = db.prepare('SELECT id, filename, uploaded_at, LENGTH(extracted_text) AS chars, 0 AS analysis_count FROM resumes WHERE id = ?').get(id);
    res.status(201).json({ resume: toJson(row) });
  } catch (e) { next(e); }
};

exports.list = (req, res) => {
  const rows = db.prepare(`SELECT r.id, r.filename, r.uploaded_at, LENGTH(r.extracted_text) AS chars,
    (SELECT COUNT(*) FROM analyses a WHERE a.resume_id = r.id) AS analysis_count
    FROM resumes r WHERE r.user_id = ? ORDER BY r.uploaded_at DESC, r.id DESC`).all(req.user.id);
  res.json({ resumes: rows.map(toJson) });
};

exports.remove = (req, res, next) => {
  try {
    const result = db.prepare('DELETE FROM resumes WHERE id = ? AND user_id = ?').run(Number(req.params.id), req.user.id);
    if (!result.changes) throw httpError(404, 'Resume not found.');
    res.json({ ok: true });
  } catch (e) { next(e); }
};
