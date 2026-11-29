// Makes sure every analysis (Gemini or rule-based) has the same shape before it is stored or shown.
const SECTION_LABELS = { contact: 'Contact information', summary: 'Professional summary', education: 'Education', skills: 'Technical skills', projects: 'Projects', experience: 'Experience', certifications: 'Certifications' };
const STATUSES = ['strong', 'adequate', 'weak', 'missing'];
const clamp = (n) => Math.max(0, Math.min(100, Math.round(Number(n) || 0)));
const str = (v, max = 600) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const strs = (v, n = 30, max = 300) => (Array.isArray(v) ? v.map((x) => str(typeof x === 'string' ? x : x && (x.text || x.name), max)).filter(Boolean).slice(0, n) : []);
const statusFor = (score, missing) => (missing ? 'missing' : score >= 75 ? 'strong' : score >= 50 ? 'adequate' : 'weak');

function normalize(raw, engine) {
  const r = raw || {};
  const sc = r.scores || {};
  const secIn = Array.isArray(r.sections) ? r.sections : [];
  const sections = Object.keys(SECTION_LABELS).map((key) => {
    const s = secIn.find((x) => x && x.key === key) || {};
    const score = clamp(s.score);
    const status = STATUSES.includes(s.status) ? s.status : statusFor(score, score === 0);
    return { key, label: SECTION_LABELS[key], status, score: status === 'missing' ? 0 : score, feedback: str(s.feedback, 500) };
  });
  const jd = r.jobDescription || r.jd || {};
  const skills = r.skills || {};
  return {
    engine: { type: engine.type, model: engine.model || null, note: engine.note || '' },
    scores: { overall: clamp(sc.overall), ats: clamp(sc.ats), match: clamp(sc.match) },
    candidate: { name: str(r.candidate && r.candidate.name, 100), email: str(r.candidate && r.candidate.email, 120), phone: str(r.candidate && r.candidate.phone, 40), links: strs(r.candidate && r.candidate.links, 5, 150) },
    education: strs(r.education, 8, 220), experience: strs(r.experience, 8, 220), projects: strs(r.projects, 10, 220), certifications: strs(r.certifications, 10, 220),
    skills: { found: strs(skills.found, 60, 60), relevant: strs(skills.relevant, 40, 60), missing: strs(skills.missing, 30, 60), recommended: strs(skills.recommended, 20, 60) },
    keywords: strs(r.keywords, 25, 50),
    jd: { provided: !!jd.provided, matched: strs(jd.matched, 40, 60), missing: strs(jd.missing, 40, 60), unmetRequirements: strs(jd.unmetRequirements, 8, 300) },
    sections,
    weaknesses: (Array.isArray(r.weaknesses) ? r.weaknesses : []).map((w) => ({ type: w && w.type === 'quality' ? 'quality' : 'missing', text: str(typeof w === 'string' ? w : w && w.text, 400) })).filter((w) => w.text).slice(0, 12),
    suggestions: strs(r.suggestions, 12, 400),
    improvedSummary: str(r.improvedSummary, 900),
    projectIdeas: (Array.isArray(r.projectIdeas) ? r.projectIdeas : []).map((p) => ({ title: str(p && p.title, 100), description: str(p && p.description, 300), skills: strs(p && p.skills, 6, 40) })).filter((p) => p.title).slice(0, 4),
    interviewQuestions: strs(r.interviewQuestions, 5, 300),
    disclaimer: 'ATS and job-match scores are estimates produced by this tool. They are not scores from any employer\'s recruitment system and do not guarantee that a resume will pass an ATS.',
  };
}
module.exports = { normalize, SECTION_LABELS, clamp, statusFor };
