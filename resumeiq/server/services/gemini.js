const { geminiKey, geminiModel } = require('../config/env');
const { normalize } = require('./normalize');
const { resolveRole } = require('./roles');

const SCHEMA = `{
 "scores": {"overall": 0-100, "ats": 0-100, "match": 0-100},
 "candidate": {"name": "", "email": "", "phone": "", "links": []},
 "education": ["one line per qualification found"], "experience": ["one line per job/internship found"], "projects": ["one line per project found"], "certifications": ["one line per certification found"],
 "skills": {"found": [], "relevant": ["found skills relevant to the role"], "missing": ["important skills for the role not evidenced in the resume"], "recommended": ["worth learning next"]},
 "keywords": ["important keywords present in the resume"],
 "jobDescription": {"provided": true|false, "matched": [], "missing": [], "unmetRequirements": ["requirements in the job description not demonstrated in the resume"]},
 "sections": [{"key": "contact|summary|education|skills|projects|experience|certifications", "score": 0-100, "status": "strong|adequate|weak|missing", "feedback": ""}],
 "weaknesses": [{"type": "missing|quality", "text": ""}],
 "suggestions": ["specific, actionable"],
 "improvedSummary": "3-4 sentences using ONLY facts present in the resume",
 "projectIdeas": [{"title": "", "description": "", "skills": []}],
 "interviewQuestions": ["exactly 5 questions"]
}`;

function buildPrompt(text, role, jd) {
  return `You are an experienced technical recruiter and ATS resume evaluator reviewing a student's resume.

TARGET ROLE: ${role}
JOB DESCRIPTION: ${jd ? jd.slice(0, 8000) : '(none provided - set jobDescription.provided to false and leave its lists empty)'}

STRICT RULES
- Use only information that is present in the resume text. Never invent experience, qualifications, certificates, skills or projects.
- Do not assume anything about information that is not in the resume. If something is absent, report it as type "missing". If it is present but weak, report it as type "quality". Use status "missing" only when the section is absent.
- ATS and match scores are estimates. Never claim the resume will or will not pass an ATS.
- improvedSummary must be based only on the candidate's actual qualifications, skills and projects.
- Provide exactly 5 interview questions tailored to the role and the resume.
- Be specific and practical. Return ONLY one JSON object matching this shape, with no markdown and no commentary:
${SCHEMA}

RESUME TEXT
"""
${text.slice(0, 14000)}
"""`;
}

async function analyzeWithGemini(text, { jobRole, jobDescription }) {
  const role = resolveRole(jobRole).label;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 60000);
  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(geminiModel)}:generateContent`, {
      method: 'POST',
      signal: controller.signal,
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': geminiKey },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: buildPrompt(text, role, (jobDescription || '').trim()) }] }],
        generationConfig: { temperature: 0.2, responseMimeType: 'application/json' },
      }),
    });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new Error(`Gemini API returned ${res.status}${body.error && body.error.message ? ': ' + body.error.message.slice(0, 140) : ''}`);
    }
    const data = await res.json();
    const raw = ((data.candidates || [])[0] || {}).content?.parts?.map((p) => p.text || '').join('') || '';
    if (!raw) throw new Error('Gemini returned an empty response');
    let parsed;
    try { parsed = JSON.parse(raw.replace(/^```(?:json)?|```$/g, '').trim()); } catch { throw new Error('Gemini returned invalid JSON'); }
    if (!parsed.scores) throw new Error('Gemini response was missing scores');
    return normalize(parsed, { type: 'gemini', model: geminiModel, note: `Analysed by Google Gemini (${geminiModel}). AI output can contain mistakes, so please review it.` });
  } finally {
    clearTimeout(timer);
  }
}

module.exports = { analyzeWithGemini, enabled: () => !!geminiKey };
