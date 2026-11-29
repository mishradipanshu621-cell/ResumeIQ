import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { AlertTriangle, ArrowLeft, Check, Copy, Download, Info, Lightbulb, ScanSearch, Sparkles } from 'lucide-react';
import api, { errMsg } from '../services/api.js';
import { Alert, Bar, Chip, PageLoader, ScoreRing, Spinner, StatusBadge } from '../components/ui.jsx';
import { fmtDateTime, scoreWord } from '../utils/format.js';
import useTitle from '../hooks/useTitle.js';

const Section = ({ title, subtitle, children }) => (
  <section className="card p-5 sm:p-6">
    <h2 className="text-lg font-semibold">{title}</h2>
    {subtitle && <p className="mt-0.5 text-sm text-ink-500">{subtitle}</p>}
    <div className="mt-4">{children}</div>
  </section>
);
const Chips = ({ items, tone, empty }) => (items.length ? <div className="flex flex-wrap gap-2">{items.map((s) => <Chip key={s} tone={tone}>{s}</Chip>)}</div> : <p className="text-sm text-ink-400">{empty}</p>);

export default function Report() {
  const { id } = useParams();
  const [rec, setRec] = useState(null);
  const [error, setError] = useState('');
  const [pdfBusy, setPdfBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  useTitle(rec ? `${rec.jobRole} report` : 'Report');

  useEffect(() => {
    setRec(null); setError('');
    api.get(`/analysis/${id}`).then((r) => setRec(r.data.analysis)).catch((e) => setError(errMsg(e)));
  }, [id]);

  const downloadPdf = async () => {
    setPdfBusy(true);
    try {
      const res = await api.get(`/analysis/${id}/pdf`, { responseType: 'blob' });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement('a'); a.href = url; a.download = `ResumeIQ-${rec.jobRole.replace(/\W+/g, '-')}-report.pdf`; a.click();
      URL.revokeObjectURL(url);
    } catch (e) { setError('Could not create the PDF. ' + errMsg(e)); }
    finally { setPdfBusy(false); }
  };
  const copy = async () => { try { await navigator.clipboard.writeText(rec.analysis.improvedSummary); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { /* clipboard unavailable */ } };

  if (error && !rec) return <div className="space-y-4"><Alert>{error}</Alert><Link to="/history" className="btn-ghost"><ArrowLeft className="h-4 w-4" /> Back to history</Link></div>;
  if (!rec) return <PageLoader label="Loading report" />;
  const a = rec.analysis;
  const matchedCount = a.skills.relevant.length; const missingCount = a.skills.missing.length;
  const pie = [{ name: 'Found', value: matchedCount, color: '#059669' }, { name: 'Missing', value: missingCount, color: '#E11D48' }].filter((d) => d.value > 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link to="/history" className="mb-2 inline-flex items-center gap-1 text-sm text-ink-500 hover:text-ink-900"><ArrowLeft className="h-4 w-4" /> Analysis history</Link>
          <h1 className="text-2xl font-semibold sm:text-3xl">{rec.jobRole}</h1>
          <p className="mt-1 text-sm text-ink-500">{rec.filename} · {fmtDateTime(rec.createdAt)}{a.candidate.name && <> · {a.candidate.name}</>}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className="btn-primary" onClick={downloadPdf} disabled={pdfBusy}>{pdfBusy ? <Spinner className="h-4 w-4" /> : <Download className="h-4 w-4" />} Download PDF</button>
          <Link to="/analyze" className="btn-ghost"><ScanSearch className="h-4 w-4" /> Analyze Another Resume</Link>
          <Link to="/dashboard" className="btn-ghost">Back to Dashboard</Link>
        </div>
      </div>
      {error && <Alert onClose={() => setError('')}>{error}</Alert>}

      <div className={`flex items-start gap-3 rounded-lg border px-4 py-3 text-sm ${a.engine.type === 'gemini' ? 'border-violet-200 bg-violet-50 text-ink-700' : 'border-amber-200 bg-amber-50 text-amber-900'}`}>
        {a.engine.type === 'gemini' ? <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-violet-600" /> : <Info className="mt-0.5 h-4 w-4 shrink-0" />}
        <div><strong>{a.engine.type === 'gemini' ? `AI analysis (${a.engine.model})` : 'Basic rule-based evaluation'}.</strong> {a.engine.note}</div>
      </div>

      <section className="card grid items-center gap-8 p-6 sm:grid-cols-[auto_1fr] sm:p-8">
        <div className="flex flex-col items-center"><ScoreRing value={a.scores.overall} size={170} stroke={13} label="Overall resume score" /><span className="mt-1 text-sm text-ink-400">{scoreWord(a.scores.overall)}</span></div>
        <div className="grid gap-6 sm:grid-cols-2">
          <div><div className="mb-2 flex items-baseline justify-between"><h3 className="text-base font-semibold">ATS compatibility</h3><span className="font-display text-2xl font-semibold">{a.scores.ats}</span></div><Bar value={a.scores.ats} /><p className="mt-2 text-xs text-ink-500">Estimate of how readable your resume is to screening software.</p></div>
          <div><div className="mb-2 flex items-baseline justify-between"><h3 className="text-base font-semibold">Job match</h3><span className="font-display text-2xl font-semibold">{a.scores.match}%</span></div><Bar value={a.scores.match} /><p className="mt-2 text-xs text-ink-500">{a.jd.provided ? 'Based on the role and the job description you pasted.' : 'Based on the selected role only. Add a job description for a sharper match.'}</p></div>
          <p className="flex gap-2 text-xs text-ink-500 sm:col-span-2"><Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />{a.disclaimer}</p>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
        <Section title="Skills match" subtitle="Skills expected for this role">
          {pie.length ? (
            <div className="relative h-52"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={pie} dataKey="value" innerRadius={58} outerRadius={82} paddingAngle={2} stroke="none">{pie.map((d) => <Cell key={d.name} fill={d.color} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center"><span className="font-display text-3xl font-semibold">{matchedCount}</span><span className="text-xs text-ink-500">of {matchedCount + missingCount} found</span></div></div>
          ) : <p className="py-10 text-center text-sm text-ink-400">No role skills could be compared.</p>}
          <div className="mt-2 flex justify-center gap-4 text-xs text-ink-500"><span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-full bg-emerald-600" />Found</span><span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-full bg-rose-600" />Missing</span></div>
        </Section>
        <div className="space-y-6">
          <Section title="Matched skills"><Chips items={a.skills.relevant} tone="good" empty="No role-relevant skills were detected." /></Section>
          <Section title="Missing skills" subtitle="Add these only if you genuinely have them."><Chips items={a.skills.missing} tone="bad" empty="No important skills are missing." />
            {a.skills.recommended.length > 0 && <div className="mt-4"><p className="mb-2 text-sm font-medium text-ink-700">Worth learning next</p><Chips items={a.skills.recommended} tone="accent" empty="" /></div>}</Section>
        </div>
      </div>

      {a.jd.provided && (
        <Section title="Job description analysis" subtitle="How your resume compares with the posting you pasted">
          <div className="grid gap-6 sm:grid-cols-2">
            <div><p className="mb-2 text-sm font-medium text-ink-700">Matched keywords</p><Chips items={a.jd.matched} tone="good" empty="No keywords matched." /></div>
            <div><p className="mb-2 text-sm font-medium text-ink-700">Missing keywords</p><Chips items={a.jd.missing} tone="bad" empty="No keywords are missing." /></div>
          </div>
          {a.jd.unmetRequirements.length > 0 && <div className="mt-5"><p className="mb-2 text-sm font-medium text-ink-700">Requirements not shown in your resume</p><ul className="space-y-2 text-sm text-ink-600">{a.jd.unmetRequirements.map((r) => <li key={r} className="flex gap-2"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />{r}</li>)}</ul></div>}
        </Section>
      )}

      {a.keywords.length > 0 && <Section title="Important keywords in your resume"><Chips items={a.keywords} tone="accent" empty="" /></Section>}

      <Section title="Section-by-section evaluation">
        <ul className="divide-y divide-ink-100">
          {a.sections.map((s) => (
            <li key={s.key} className="grid gap-2 py-4 sm:grid-cols-[180px_1fr] sm:gap-6">
              <div className="flex items-center gap-2"><span className="font-medium text-ink-900">{s.label}</span><StatusBadge status={s.status} /></div>
              <div><div className="flex items-center gap-3"><Bar value={s.score} className="max-w-xs" /><span className="text-xs tabular-nums text-ink-500">{s.score}/100</span></div><p className="mt-1.5 text-sm text-ink-600">{s.feedback}</p></div>
            </li>
          ))}
        </ul>
      </Section>

      <div className="grid gap-6 lg:grid-cols-2">
        <Section title="Resume weaknesses" subtitle="Missing means not found. Quality means present but weak.">
          <ul className="space-y-3">{a.weaknesses.map((w, i) => <li key={i} className="flex gap-3 text-sm"><Chip tone={w.type === 'missing' ? 'bad' : 'warn'}>{w.type === 'missing' ? 'Missing' : 'Quality'}</Chip><span className="text-ink-700">{w.text}</span></li>)}</ul>
        </Section>
        <Section title="Actionable improvements">
          <ul className="space-y-3">{a.suggestions.map((s, i) => <li key={i} className="flex gap-3 text-sm text-ink-700"><Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-violet-600" />{s}</li>)}</ul>
        </Section>
      </div>

      <Section title="Improved professional summary" subtitle="A draft built only from what is in your resume. Edit it before you use it.">
        <p className="rounded-lg bg-violet-50 p-4 text-sm leading-relaxed text-ink-800">{a.improvedSummary || 'A summary could not be generated.'}</p>
        {a.improvedSummary && <button className="btn-ghost mt-3" onClick={copy}>{copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}{copied ? 'Copied' : 'Copy summary'}</button>}
      </Section>

      <div className="grid gap-6 lg:grid-cols-2">
        <Section title="Recommended projects" subtitle="Ideas that close your skill gaps for this role">
          <ul className="space-y-4">{a.projectIdeas.map((p) => <li key={p.title}><p className="font-medium text-ink-900">{p.title}</p><p className="mt-0.5 text-sm text-ink-600">{p.description}</p><div className="mt-2 flex flex-wrap gap-1.5">{p.skills.map((s) => <Chip key={s} tone="accent">{s}</Chip>)}</div></li>)}</ul>
        </Section>
        <Section title="Interview questions" subtitle="Practise answering these out loud">
          <ol className="list-decimal space-y-3 pl-5 text-sm text-ink-700 marker:font-semibold marker:text-violet-600">{a.interviewQuestions.map((q) => <li key={q} className="pl-1">{q}</li>)}</ol>
        </Section>
      </div>
    </div>
  );
}
