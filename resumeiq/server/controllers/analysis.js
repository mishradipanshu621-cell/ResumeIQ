const db = require('../config/db');
const { analyzeResume } = require('../services/ruleEngine');
const gemini = require('../services/gemini');
const { geminiKey } = require('../config/env');
const { streamReport } = require('../services/pdfReport');
const { httpError } = require('../utils/validate');

const serialize = (r, full) => ({
  id: r.id, resumeId: r.resume_id, filename: r.filename, jobRole: r.job_role, overallScore: r.overall_score, atsScore: r.ats_score, matchScore: r.match_score, createdAt: r.created_at,
  ...(full ? { jobDescription: r.job_description || '', analysis: JSON.parse(r.analysis_json) } : { engine: r.engine }),
});
const owned = (id, userId) => db.prepare('SELECT a.*, r.filename FROM analyses a JOIN resumes r ON r.id = a.resume_id WHERE a.id = ? AND a.user_id = ?').get(Number(id), userId);

exports.analyze = async (req, res, next) => {
  try {
    const { resumeId, jobRole, jobDescription } = req.body || {};
    const role = typeof jobRole === 'string' ? jobRole.trim() : '';
    const jd = typeof jobDescription === 'string' ? jobDescription.trim() : '';
    if (!role || role.length > 100) throw httpError(400, 'Select or enter a job role (up to 100 characters).');
    if (jd.length > 15000) throw httpError(400, 'The job description is too long (15,000 characters maximum).');
    const resume = db.prepare('SELECT * FROM resumes WHERE id = ? AND user_id = ?').get(Number(resumeId), req.user.id);
    if (!resume) throw httpError(404, 'Resume not found. Upload it again and retry.');

    let analysis;
    if (gemini.enabled()) {
      try {
        analysis = await gemini.analyzeWithGemini(resume.extracted_text, { jobRole: role, jobDescription: jd });
      } catch (e) {
        const reason = String(e.name === 'AbortError' ? 'the request timed out' : e.message).replace(geminiKey, '[key]').slice(0, 200);
        console.warn('[gemini] falling back to rule-based:', reason);
        analysis = analyzeResume(resume.extracted_text, { jobRole: role, jobDescription: jd });
        analysis.engine.note = `The Gemini request failed (${reason}), so this report uses the basic rule-based evaluation instead. ` + analysis.engine.note;
      }
    } else {
      analysis = analyzeResume(resume.extracted_text, { jobRole: role, jobDescription: jd });
      analysis.engine.note = 'No Gemini API key is configured, so this report uses the basic rule-based evaluation. ' + analysis.engine.note;
    }

    const id = db.prepare(`INSERT INTO analyses (user_id, resume_id, job_role, job_description, overall_score, ats_score, match_score, analysis_json)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)`).run(req.user.id, resume.id, role, jd || null, analysis.scores.overall, analysis.scores.ats, analysis.scores.match, JSON.stringify(analysis)).lastInsertRowid;
    res.status(201).json({ analysis: serialize(owned(id, req.user.id), true) });
  } catch (e) { next(e); }
};

exports.history = (req, res) => {
  const rows = db.prepare(`SELECT a.id, a.resume_id, r.filename, a.job_role, a.overall_score, a.ats_score, a.match_score, a.created_at,
    json_extract(a.analysis_json, '$.engine.type') AS engine
    FROM analyses a JOIN resumes r ON r.id = a.resume_id WHERE a.user_id = ? ORDER BY a.created_at DESC, a.id DESC`).all(req.user.id);
  res.json({ analyses: rows.map((r) => serialize(r, false)) });
};

exports.get = (req, res, next) => {
  try {
    const row = owned(req.params.id, req.user.id);
    if (!row) throw httpError(404, 'Report not found.');
    res.json({ analysis: serialize(row, true) });
  } catch (e) { next(e); }
};

exports.remove = (req, res, next) => {
  try {
    const result = db.prepare('DELETE FROM analyses WHERE id = ? AND user_id = ?').run(Number(req.params.id), req.user.id);
    if (!result.changes) throw httpError(404, 'Report not found.');
    res.json({ ok: true });
  } catch (e) { next(e); }
};

exports.pdf = (req, res, next) => {
  try {
    const row = owned(req.params.id, req.user.id);
    if (!row) throw httpError(404, 'Report not found.');
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="ResumeIQ-report-${row.id}.pdf"`);
    streamReport(res, { ...serialize(row, true), userName: req.user.full_name });
  } catch (e) { next(e); }
};
