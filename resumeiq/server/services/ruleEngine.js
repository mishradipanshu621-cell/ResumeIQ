// Basic rule-based resume evaluation. Used when no Gemini key is configured or the Gemini call fails.
// It only reports what it can find in the resume text; it never invents experience, skills or certificates.
const { TECH, SOFT, resolveRole } = require('./roles');
const { normalize, clamp, statusFor } = require('./normalize');

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const aliasRe = (aliases) => new RegExp('(?<![A-Za-z0-9+#.])(?:' + aliases.map(esc).join('|') + ')(?![A-Za-z0-9+#])', 'i');
const BANK = [...Object.entries(TECH).map(([name, a]) => ({ name, soft: false, re: aliasRe(a) })), ...Object.entries(SOFT).map(([name, a]) => ({ name, soft: true, re: aliasRe(a) }))];
const BANK_BY_NAME = new Map(BANK.map((b) => [b.name.toLowerCase(), b]));

const hasTerm = (text, term) => {
  const b = BANK_BY_NAME.get(term.toLowerCase());
  return (b ? b.re : new RegExp('(?<![A-Za-z0-9])' + esc(term) + '(?![A-Za-z0-9])', 'i')).test(text);
};
const findSkills = (text) => ({ technical: BANK.filter((b) => !b.soft && b.re.test(text)).map((b) => b.name), soft: BANK.filter((b) => b.soft && b.re.test(text)).map((b) => b.name) });
const uniq = (a) => [...new Set(a)];
const trim = (s, n) => (s.length > n ? s.slice(0, n - 1) + '…' : s);

const HEAD = [
  ['summary', /^((professional|career) )?(summary|profile|objective)$|^about me$/],
  ['education', /^(education|academics?|academic (background|qualifications?)|qualifications?|educational (background|qualifications?))$/],
  ['skills', /^((technical|key|core|it) )?skills?( (set|summary))?$|^(skills|technical skills)( (&|and) \w+)?$|^technologies$|^tech stack$|^core competenc(y|ies)$/],
  ['experience', /^((work|professional|industrial|relevant) )?experience$|^(internships?|internship experience|employment( history)?|work history)$|^internships? (&|and) \w+$/],
  ['projects', /^((academic|personal|key|major|technical|notable) )?projects?$|^projects? (&|and) \w+$/],
  ['certifications', /^(certifications?|certificates?|licen[cs]es?( (&|and) certifications?)?|courses|training|certifications? (&|and) \w+|courses (&|and) certifications?)$/],
  ['other', /^(achievements?|awards?|honou?rs|extra ?curricular(s| activities)?|activities|interests|hobbies|languages|references|publications|positions? of responsibility|declaration|personal (details|information))$/],
];

function splitSections(text) {
  const out = { header: [] };
  let cur = 'header';
  for (const line of text.split('\n')) {
    const l = line.toLowerCase().replace(/[^a-z& ]/g, ' ').replace(/\s+/g, ' ').trim();
    const hit = l && line.trim().length <= 45 ? HEAD.find(([, re]) => re.test(l)) : null;
    if (hit) { cur = hit[0]; if (!out[cur]) out[cur] = []; continue; }
    (out[cur] = out[cur] || []).push(line);
  }
  return Object.fromEntries(Object.entries(out).map(([k, v]) => [k, v.join('\n').trim()]));
}

const lines = (s, n, max) => (s || '').split('\n').map((x) => x.replace(/^[•\-*▪●◦·\s]+/, '').trim()).filter((x) => x.length > 2).slice(0, n).map((x) => trim(x, max));
const VERBS = /\b(developed|built|designed|implemented|created|led|managed|optimi[sz]ed|automated|deployed|integrated|analy[sz]ed|improved|reduced|increased|engineered|architected|collaborated|delivered|launched|trained|tested|migrated|configured|maintained|achieved|organi[sz]ed)\b/gi;
const METRIC = /\d+(\.\d+)?\s?%|\b\d{2,}\+?\s?(users|students|records|requests|clients|customers|endpoints|apis|models|datasets|projects|members|people|rows|transactions)\b|[$₹€]\s?\d+/gi;
const count = (s, re) => ((s || '').match(re) || []).length;

const BASIC = new Set(['HTML', 'CSS', 'Git', 'GitHub', 'SQL', 'Excel', 'Documentation', 'Linux', 'Postman']);
const STOP = new Set('the and for with that this have has are will you your our from their they them who what when where which been being also into such than then there these those about over under more most other some any can may must should would could able including include etc per within across using use used work working team role job candidate company years year experience required requirements preferred responsibilities strong good knowledge skills ability looking join help build make well new'.split(' '));

function jdKeywords(jd) {
  const bank = BANK.filter((b) => b.re.test(jd)).map((b) => b.name);
  const freq = {};
  for (const w of jd.toLowerCase().match(/[a-z][a-z+#.]{3,}/g) || []) { const k = w.replace(/\.$/, ''); if (!STOP.has(k)) freq[k] = (freq[k] || 0) + 1; }
  const frequent = Object.entries(freq).filter(([, c]) => c >= 2).sort((a, b) => b[1] - a[1]).map(([w]) => w).filter((w) => !bank.some((b) => b.toLowerCase() === w)).slice(0, 12);
  return uniq([...bank, ...frequent]).slice(0, 40);
}

function unmetRequirements(jd, text) {
  const out = [];
  for (const raw of jd.split(/\n|(?<=[.;])\s/)) {
    const s = raw.replace(/^[•\-*\s]+/, '').trim();
    if (s.length < 15 || !/(required|must|should have|proficien|experience (with|in)|knowledge of|familiar|strong|ability to|hands-on)/i.test(s)) continue;
    const absent = BANK.filter((b) => b.re.test(s) && !b.re.test(text)).map((b) => b.name);
    if (absent.length) out.push(`${trim(s, 160)} (not found in resume: ${absent.slice(0, 4).join(', ')})`);
    if (out.length >= 5) break;
  }
  return out;
}

function analyzeResume(text, { jobRole, jobDescription } = {}) {
  const jd = (jobDescription || '').trim();
  const role = resolveRole(jobRole);
  const sec = splitSections(text);
  const lower = text.toLowerCase();

  // ---- contact
  const email = (text.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/) || [])[0] || '';
  const phone = (text.match(/\+?\d[\d\s().-]{8,17}\d/g) || []).find((m) => { const d = m.replace(/\D/g, '').length; return d >= 10 && d <= 13; }) || '';
  const linkedin = (text.match(/(?:https?:\/\/)?(?:www\.)?linkedin\.com\/[^\s)]+/i) || [])[0] || '';
  const github = (text.match(/(?:https?:\/\/)?(?:www\.)?github\.com\/[^\s)]+/i) || [])[0] || '';
  const nameLine = (sec.header || text).split('\n').map((l) => l.trim()).find((l) => /^[A-Za-z][A-Za-z.' -]{3,40}$/.test(l) && l.split(/\s+/).length <= 4 && !/@|resume|curriculum/i.test(l));

  // ---- skills
  const all = findSkills(text);
  const required = uniq([...role.profile.core, ...(jd ? jdKeywords(jd).filter((k) => BANK_BY_NAME.has(k.toLowerCase())).map((k) => BANK_BY_NAME.get(k.toLowerCase()).name) : [])]);
  const foundSet = new Set(all.technical);
  const relevant = uniq([...role.profile.core, ...role.profile.extra, ...required]).filter((s) => foundSet.has(s));
  const missing = required.filter((s) => !foundSet.has(s));
  const recommended = role.profile.extra.filter((s) => !foundSet.has(s)).slice(0, 6);
  const roleCoverage = required.length ? (required.filter((s) => foundSet.has(s)).length / required.length) * 100 : 0;

  // ---- JD
  let jdInfo = { provided: false, matched: [], missing: [], unmetRequirements: [] };
  let jdCoverage = null;
  if (jd) {
    const kws = jdKeywords(jd);
    const matched = kws.filter((k) => hasTerm(text, k));
    jdInfo = { provided: true, matched, missing: kws.filter((k) => !matched.includes(k)), unmetRequirements: unmetRequirements(jd, text) };
    jdCoverage = kws.length ? (matched.length / kws.length) * 100 : roleCoverage;
  }
  const matchScore = clamp(jdCoverage === null ? roleCoverage : 0.5 * roleCoverage + 0.5 * jdCoverage);

  // ---- section scoring
  const S = {};
  const contactScore = (email ? 40 : 0) + (phone ? 30 : 0) + (linkedin ? 15 : 0) + (github ? 15 : 0);
  S.contact = { score: contactScore, miss: !email && !phone, fb: [!email && 'No email address found.', !phone && 'No phone number found.', !linkedin && 'No LinkedIn link found.', !github && 'No GitHub link found.'].filter(Boolean).join(' ') || 'Email, phone and profile links are all present.' };
  const sumWords = (sec.summary || '').split(/\s+/).filter(Boolean).length;
  S.summary = { miss: !sec.summary, score: !sec.summary ? 0 : sumWords < 20 ? 50 : sumWords <= 80 ? 90 : 70, fb: !sec.summary ? 'No summary or objective section was detected.' : sumWords < 20 ? `The summary is very short (${sumWords} words).` : sumWords > 80 ? `The summary is long (${sumWords} words). Aim for 3 to 4 lines.` : 'The summary length is appropriate.' };
  const hasDegree = /\b(b\.?\s?tech|b\.?\s?e\b|bachelor|bca|mca|m\.?\s?tech|master|b\.?\s?sc|m\.?\s?sc|mba|diploma|12th|hsc|intermediate)\b/i.test(sec.education || '');
  const hasYear = /\b(19|20)\d{2}\b/.test(sec.education || '') || /cgpa|gpa|percentage|%/i.test(sec.education || '');
  S.education = { miss: !sec.education, score: !sec.education ? 0 : 60 + (hasDegree ? 20 : 0) + (hasYear ? 20 : 0), fb: !sec.education ? 'No education section was detected.' : [!hasDegree && 'Degree name was not clearly detected.', !hasYear && 'No graduation year or CGPA/percentage found.'].filter(Boolean).join(' ') || 'Degree and year/grade details are present.' };
  const skillsText = sec.skills || '';
  const skillCount = findSkills(skillsText || text).technical.length;
  S.skills = { miss: !sec.skills && skillCount === 0, score: skillCount >= 8 ? 95 : skillCount >= 5 ? 75 : skillCount >= 3 ? 55 : skillCount > 0 ? 35 : 0, fb: !sec.skills ? `No dedicated skills section detected${skillCount ? `, but ${skillCount} skills appear elsewhere in the text` : ''}.` : `${skillCount} recognised technical skills listed.` };
  const projText = sec.projects || '';
  const projMetrics = count(projText, METRIC);
  S.projects = { miss: !projText, score: !projText ? 0 : Math.min(100, (projText.length < 150 ? 40 : projText.length < 400 ? 65 : 85) + (projMetrics ? 10 : 0)), fb: !projText ? 'No projects section was detected.' : projText.length < 150 ? 'Projects are described very briefly. Add what you built, the tools used and the outcome.' : projMetrics ? 'Projects are described with some measurable results.' : 'Projects are described, but no measurable outcomes were found.' };
  const expText = sec.experience || '';
  const verbs = count(expText, VERBS); const expMetrics = count(expText, METRIC);
  S.experience = { miss: !expText, score: !expText ? 0 : Math.min(100, (expText.length < 150 ? 40 : 65) + Math.min(verbs, 4) * 4 + (expMetrics ? 15 : 0)), fb: !expText ? 'No experience or internship section detected. This is acceptable for a fresher if projects and certifications are strong.' : `${verbs} action verbs and ${expMetrics} measurable results found in this section.` };
  const certLines = lines(sec.certifications, 10, 200);
  S.certifications = { miss: !certLines.length, score: !certLines.length ? 0 : certLines.length >= 2 ? 90 : 70, fb: !certLines.length ? 'No certifications section detected.' : `${certLines.length} certification entries found.` };

  const sections = Object.entries(S).map(([key, s]) => ({ key, score: s.score, status: statusFor(s.score, s.miss), feedback: s.fb }));
  const W = { contact: 15, summary: 10, education: 15, skills: 20, projects: 15, experience: 15, certifications: 10 };
  const content = Object.entries(S).reduce((a, [k, s]) => a + s.score * W[k], 0) / 100;

  // ---- ATS estimate
  let ats = 100; const len = text.length;
  if (!email) ats -= 15; if (!phone) ats -= 8;
  if (!sec.education) ats -= 12; if (!sec.skills) ats -= 12; if (!sec.experience && !sec.projects) ats -= 12;
  if (len < 1500) ats -= 15; else if (len > 9000) ats -= 8;
  if ((text.match(/[^\x00-\x7F]/g) || []).length / len > 0.05) ats -= 10;
  if (lines(text, 400, 200).length < 15) ats -= 8;
  ats = clamp(ats);
  const overall = clamp(0.4 * content + 0.25 * ats + 0.35 * matchScore);

  // ---- weaknesses and suggestions
  const weaknesses = []; const suggestions = [];
  for (const s of sections) {
    if (s.status === 'missing') weaknesses.push({ type: 'missing', text: `${{ contact: 'Contact details', summary: 'Professional summary', education: 'Education section', skills: 'Skills section', projects: 'Projects section', experience: 'Experience/internship section', certifications: 'Certifications section' }[s.key]} not found. ${s.feedback}` });
    else if (s.status === 'weak') weaknesses.push({ type: 'quality', text: `${s.key[0].toUpperCase() + s.key.slice(1)} section is weak. ${s.feedback}` });
  }
  const totalMetrics = count(text, METRIC);
  if (!totalMetrics) { weaknesses.push({ type: 'quality', text: 'No measurable results (percentages, counts, sizes) were found. Bullets read as duties rather than outcomes.' }); suggestions.push('Where it is true, add numbers to your bullets, for example users served, accuracy achieved, time saved or dataset size.'); }
  if (count(text, /\b(responsible for|worked on|helped with|involved in)\b/gi) >= 2) { weaknesses.push({ type: 'quality', text: 'Several bullets start with passive phrases such as "responsible for" or "worked on".' }); suggestions.push('Start bullets with action verbs such as Built, Designed, Implemented or Automated, followed by the result.'); }
  if (count(text, /\bI\b/g) >= 4) weaknesses.push({ type: 'quality', text: 'First-person wording ("I") appears several times. Resumes normally avoid it.' });
  if (len < 1500) weaknesses.push({ type: 'quality', text: 'The resume text is quite short, so there may not be enough detail for a recruiter or ATS to assess.' });
  if (missing.length) suggestions.push(`The role asks for skills not found in your resume: ${missing.slice(0, 8).join(', ')}. Add only those you genuinely have, or plan to learn them through a project.`);
  if (jd && jdInfo.missing.length) suggestions.push(`Job description keywords not found in your resume: ${jdInfo.missing.slice(0, 8).join(', ')}. Use the same wording where it honestly applies.`);
  if (!linkedin || !github) suggestions.push('Add links to your GitHub and LinkedIn profiles so reviewers can verify your work.');
  if (S.projects.score < 85 && !S.projects.miss) suggestions.push('For each project, write what it does, which tools you used and what you personally built or achieved.');
  if (S.summary.miss) suggestions.push('Add a 3 to 4 line professional summary at the top that states your degree, your strongest skills and the role you are targeting.');
  if (S.experience.miss && !S.projects.miss) suggestions.push('You have no experience section, so lead with a strong Projects section and consider an internship, open-source contribution or freelance task.');
  suggestions.push('Use standard section headings (Education, Skills, Projects, Experience) and a single-column layout so ATS software can read the file reliably.');
  if (!weaknesses.length) weaknesses.push({ type: 'quality', text: 'No major structural weaknesses were detected by the rule-based checks. A human reviewer may still find issues this tool cannot see.' });

  // ---- improved summary: built only from facts found in the resume
  const degree = ((sec.education || '').match(/\b(b\.?\s?tech[^,\n]{0,40}|b\.?\s?e\b[^,\n]{0,30}|bachelor[^,\n]{0,45}|bca|mca|m\.?\s?tech[^,\n]{0,40}|master[^,\n]{0,45}|b\.?\s?sc[^,\n]{0,30}|m\.?\s?sc[^,\n]{0,30}|mba|diploma[^,\n]{0,30})/i) || [])[0];
  const projItems = lines(projText, 12, 100).filter((l) => l.length <= 90 && !/[.;]$/.test(l));
  const topSkills = (relevant.length ? relevant : all.technical).slice(0, 6);
  const parts = [`${degree ? `${degree.trim()} candidate` : 'Candidate'} targeting ${role.label} roles.`];
  if (topSkills.length) parts.push(`Skills listed in the resume include ${topSkills.join(', ')}.`);
  if (projItems.length) parts.push(`Has completed projects such as "${projItems[0]}".`);
  if (/\bintern(ship)?\b/i.test(lower)) parts.push('Has listed internship experience.');
  parts.push('[Draft: add your real achievements and measurable results before using this summary.]');

  // ---- projects and interview questions
  const projectIdeas = role.profile.projects.map((p) => ({ ...p, score: p.skills.filter((s) => !foundSet.has(s)).length })).sort((a, b) => b.score - a.score).map(({ score, ...p }) => p);
  const q = [];
  if (projItems[0]) q.push(`Walk me through your project "${projItems[0]}". What was your role, what was the hardest problem and how did you solve it?`);
  topSkills.filter((s) => !SOFT[s] && !BASIC.has(s)).slice(0, 2).forEach((s) => q.push(`Tell me about a time you used ${s}. What did you build, and what would you do differently now?`));
  for (const rq of role.profile.questions) if (q.length < 5) q.push(rq);
  for (const g of ['Describe a technical problem you struggled with and how you worked through it.', 'Which skill from this job description or role would you need to learn first, and how would you do it?', 'Tell me about a time you worked in a team to finish something under a deadline.']) if (q.length < 5) q.push(g);

  const note = role.exact ? '' : ` The custom role "${role.label}" was matched to the closest built-in profile (${role.matchedTo}).`;
  return normalize({
    scores: { overall, ats, match: matchScore },
    candidate: { name: nameLine || '', email, phone: phone.trim(), links: [linkedin, github].filter(Boolean) },
    education: lines(sec.education, 6, 200), experience: lines(expText, 6, 200), projects: projItems.slice(0, 8), certifications: certLines.slice(0, 8),
    skills: { found: [...all.technical, ...all.soft], relevant, missing, recommended },
    keywords: uniq([...relevant, ...jdInfo.matched]).slice(0, 25),
    jd: jdInfo, sections, weaknesses, suggestions: uniq(suggestions), improvedSummary: parts.join(' '), projectIdeas, interviewQuestions: q.slice(0, 5),
  }, { type: 'rule-based', note: 'Basic rule-based evaluation. It matches keywords and checks structure; it does not understand context the way an AI model or a human reviewer does.' + note });
}

module.exports = { analyzeResume };
