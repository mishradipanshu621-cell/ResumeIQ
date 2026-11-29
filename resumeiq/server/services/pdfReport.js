const PDFDocument = require('pdfkit');

const NAVY = '#0D1838'; const VIOLET = '#6455D6'; const GRAY = '#4A5878'; const LINE = '#E4E8F2';
const safe = (s) => String(s == null ? '' : s).replace(/[^\x09\x0A\x20-\x7E\u00A0-\u00FF\u2013\u2014\u2018\u2019\u201C\u201D\u2022\u2026]/g, '');
const STATUS_COLOR = { strong: '#047857', adequate: '#B45309', weak: '#BE123C', missing: '#BE123C' };

function streamReport(res, r) {
  const a = r.analysis;
  const doc = new PDFDocument({ size: 'A4', margin: 50, bufferPages: true, info: { Title: 'ResumeIQ Analysis Report', Author: 'ResumeIQ' } });
  doc.pipe(res);
  const W = doc.page.width - 100;
  const room = (h) => { if (doc.y + h > doc.page.height - 70) doc.addPage(); };
  const h2 = (t) => { room(60); doc.moveDown(0.8).font('Helvetica-Bold').fontSize(13).fillColor(NAVY).text(safe(t)); doc.moveTo(50, doc.y + 2).lineTo(50 + W, doc.y + 2).strokeColor(LINE).lineWidth(1).stroke(); doc.moveDown(0.5); };
  const p = (t, o = {}) => doc.font(o.bold ? 'Helvetica-Bold' : o.italic ? 'Helvetica-Oblique' : 'Helvetica').fontSize(o.size || 10).fillColor(o.color || GRAY).text(safe(t), { width: W, lineGap: 2 });
  const list = (items, empty) => { if (!items || !items.length) return p(empty || 'None.', { italic: true }); items.forEach((t) => { room(24); p('\u2022  ' + t); doc.moveDown(0.2); }); };

  // header band
  doc.rect(0, 0, doc.page.width, 84).fill(NAVY);
  doc.font('Helvetica-Bold').fontSize(24).fillColor('#FFFFFF').text('ResumeIQ', 50, 28);
  doc.font('Helvetica').fontSize(10).fillColor('#C9D1E4').text('Resume Analysis Report', 50, 34, { width: W, align: 'right' });
  doc.rect(0, 84, doc.page.width, 4).fill(VIOLET);
  doc.y = 108; doc.x = 50;
  doc.font('Helvetica-Bold').fontSize(18).fillColor(NAVY).text(safe(r.jobRole), { width: W });
  p(`${r.filename}  |  Prepared for ${r.userName}  |  ${new Date(r.createdAt.replace(' ', 'T') + 'Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}`);
  p(a.engine.type === 'gemini' ? `Engine: Google Gemini (${a.engine.model})` : 'Engine: basic rule-based evaluation (no AI model was used)', { size: 9, color: VIOLET, bold: true });

  // score boxes
  doc.moveDown(0.8);
  const top = doc.y; const bw = (W - 30) / 3;
  [['Overall resume score', a.scores.overall], ['ATS compatibility (estimate)', a.scores.ats], ['Job match', a.scores.match]].forEach(([label, v], i) => {
    const x = 50 + i * (bw + 15);
    doc.roundedRect(x, top, bw, 70, 6).lineWidth(1).strokeColor(LINE).stroke();
    const num = String(v);
    doc.font('Helvetica-Bold').fontSize(28);
    const nw = doc.widthOfString(num);
    doc.fillColor(v >= 75 ? '#047857' : v >= 50 ? '#B45309' : '#BE123C').text(num, x + 14, top + 10, { lineBreak: false });
    doc.font('Helvetica').fontSize(10).fillColor(GRAY).text('/ 100', x + 14 + nw + 5, top + 26, { lineBreak: false });
    doc.font('Helvetica').fontSize(9).fillColor(GRAY).text(label, x + 14, top + 49, { width: bw - 20, lineBreak: false });
  });
  doc.y = top + 84; doc.x = 50;
  p(a.disclaimer, { italic: true, size: 8.5 });
  if (a.engine.note) { doc.moveDown(0.3); p(a.engine.note, { italic: true, size: 8.5 }); }

  h2('Skills analysis');
  p('Relevant skills found', { bold: true, color: NAVY }); p(a.skills.relevant.join(', ') || 'None detected.');
  doc.moveDown(0.4); p('Missing skills for this role', { bold: true, color: NAVY }); p(a.skills.missing.join(', ') || 'None. All expected core skills were found.');
  doc.moveDown(0.4); p('Recommended skills to learn next', { bold: true, color: NAVY }); p(a.skills.recommended.join(', ') || 'None.');
  if (a.jd.provided) {
    h2('Job description analysis');
    p('Matched keywords', { bold: true, color: NAVY }); p(a.jd.matched.join(', ') || 'None.');
    doc.moveDown(0.4); p('Missing keywords', { bold: true, color: NAVY }); p(a.jd.missing.join(', ') || 'None.');
    doc.moveDown(0.4); p('Requirements not demonstrated in the resume', { bold: true, color: NAVY }); list(a.jd.unmetRequirements, 'None found.');
  }
  h2('Section evaluation');
  a.sections.forEach((s) => { room(44); doc.font('Helvetica-Bold').fontSize(10).fillColor(NAVY).text(`${safe(s.label)}  `, { continued: true }).fillColor(STATUS_COLOR[s.status]).text(`${s.status.toUpperCase()} (${s.score}/100)`); p(s.feedback || ''); doc.moveDown(0.4); });
  h2('Resume weaknesses');
  list(a.weaknesses.map((w) => `${w.type === 'missing' ? '[Missing] ' : '[Quality] '}${w.text}`));
  h2('Improvement suggestions'); list(a.suggestions);
  h2('Improved professional summary'); p(a.improvedSummary || 'Not available.');
  h2('Recommended projects');
  if (!a.projectIdeas.length) p('None.', { italic: true });
  a.projectIdeas.forEach((x) => { room(50); p(x.title, { bold: true, color: NAVY }); p(x.description + (x.skills.length ? `  Skills: ${x.skills.join(', ')}.` : '')); doc.moveDown(0.4); });
  h2('Interview preparation'); a.interviewQuestions.forEach((q, i) => { room(30); p(`${i + 1}. ${q}`); doc.moveDown(0.3); });

  const range = doc.bufferedPageRange();
  for (let i = range.start; i < range.start + range.count; i++) {
    doc.switchToPage(i);
    const m = doc.page.margins.bottom; doc.page.margins.bottom = 0;
    doc.font('Helvetica').fontSize(8).fillColor('#9AA6C4').text(`ResumeIQ  |  Scores are estimates, not employer ATS results  |  Page ${i + 1} of ${range.count}`, 50, doc.page.height - 36, { width: W, align: 'center', lineBreak: false });
    doc.page.margins.bottom = m;
  }
  doc.end();
}

module.exports = { streamReport };
