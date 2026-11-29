import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, FileText, ScanSearch, UploadCloud, X } from 'lucide-react';
import api, { errMsg } from '../services/api.js';
import { Alert, PageHeader, Spinner } from '../components/ui.jsx';
import { ROLES } from '../utils/format.js';
import useTitle from '../hooks/useTitle.js';

const STEPS = ['Upload resume', 'Job role', 'Job description', 'Review'];
const MAX = 5 * 1024 * 1024;

export default function Analyze() {
  useTitle('Analyze resume');
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const fileInput = useRef(null);
  const [step, setStep] = useState(1);
  const [resume, setResume] = useState(null);
  const [existing, setExisting] = useState([]);
  const [progress, setProgress] = useState(null);
  const [drag, setDrag] = useState(false);
  const [role, setRole] = useState('');
  const [customRole, setCustomRole] = useState('');
  const [jd, setJd] = useState('');
  const [skipJd, setSkipJd] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.get('/resumes').then((r) => {
      setExisting(r.data.resumes);
      const pre = Number(params.get('resume'));
      const hit = r.data.resumes.find((x) => x.id === pre);
      if (hit) setResume({ id: hit.id, filename: hit.filename });
    }).catch(() => {});
  }, [params]);

  const finalRole = role === 'Other' ? customRole.trim() : role;

  const upload = async (file) => {
    setError('');
    if (!file) return;
    if (!/\.(pdf|docx)$/i.test(file.name)) return setError('Only PDF and DOCX files are supported.');
    if (file.size > MAX) return setError('This file is larger than 5 MB. Compress it or export a smaller PDF.');
    const body = new FormData(); body.append('resume', file);
    setProgress(0);
    try {
      const { data } = await api.post('/resumes/upload', body, { onUploadProgress: (e) => e.total && setProgress(Math.round((e.loaded / e.total) * 100)) });
      setResume({ id: data.resume.id, filename: data.resume.filename });
      setExisting((list) => [data.resume, ...list]);
    } catch (e) { setError(errMsg(e)); }
    finally { setProgress(null); }
  };

  const next = () => {
    setError('');
    if (step === 1 && !resume) return setError('Upload a resume or choose one you uploaded before.');
    if (step === 2 && !finalRole) return setError(role === 'Other' ? 'Type the job role you are applying for.' : 'Select a job role.');
    if (step === 3 && !skipJd && jd.trim().length < 30) return setError('Paste the job description (at least a few sentences), or tick "Continue without a job description".');
    setStep(step + 1);
  };

  const analyze = async () => {
    setBusy(true); setError('');
    try {
      const { data } = await api.post('/analysis/analyze', { resumeId: resume.id, jobRole: finalRole, jobDescription: skipJd ? '' : jd.trim() });
      navigate(`/analysis/${data.analysis.id}`);
    } catch (e) { setError(errMsg(e)); setBusy(false); }
  };

  if (busy) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center py-28 text-center" role="status">
        <Spinner className="h-10 w-10 text-violet-600" />
        <h2 className="mt-6 text-2xl font-semibold">Analyzing your resume</h2>
        <p className="mt-2 text-sm text-ink-500">Extracting skills, checking each section and comparing with {finalRole}. This can take up to a minute when an AI model is used.</p>
      </div>
    );
  }

  return (
    <>
      <PageHeader title="Analyze a resume" subtitle="Four short steps. Your report is saved automatically." />
      <ol className="mb-8 grid grid-cols-4 gap-2" aria-label="Progress">
        {STEPS.map((s, i) => {
          const n = i + 1; const done = step > n; const cur = step === n;
          return (
            <li key={s} className={`border-t-2 pt-2 text-xs sm:text-sm ${cur ? 'border-violet-600 text-ink-900' : done ? 'border-ink-900 text-ink-700' : 'border-ink-200 text-ink-400'}`} aria-current={cur ? 'step' : undefined}>
              <span className="mr-1.5 inline-flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-semibold" style={{ background: done ? '#0D1838' : cur ? '#6455D6' : '#E6EAF3', color: done || cur ? '#fff' : '#6C7A9E' }}>{done ? <Check className="h-3 w-3" /> : n}</span>
              <span className="hidden sm:inline">{s}</span>
            </li>
          );
        })}
      </ol>

      <div className="card mx-auto max-w-3xl p-6 sm:p-8">
        {error && <div className="mb-5"><Alert onClose={() => setError('')}>{error}</Alert></div>}

        {step === 1 && (
          <div>
            <h2 className="text-xl font-semibold">Upload your resume</h2>
            <p className="mt-1 text-sm text-ink-500">PDF or DOCX, up to 5 MB. Scanned images are not supported.</p>
            <div
              onDragOver={(e) => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)}
              onDrop={(e) => { e.preventDefault(); setDrag(false); upload(e.dataTransfer.files[0]); }}
              onClick={() => fileInput.current?.click()} role="button" tabIndex={0} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && fileInput.current?.click()}
              className={`mt-5 flex cursor-pointer flex-col items-center rounded-xl border-2 border-dashed px-6 py-12 text-center transition-colors ${drag ? 'border-violet-500 bg-violet-50' : 'border-ink-200 hover:border-violet-400 hover:bg-ink-50'}`}
            >
              <UploadCloud className="h-9 w-9 text-violet-600" />
              <p className="mt-3 font-medium text-ink-900">Drag and drop your resume here</p>
              <p className="text-sm text-ink-500">or click to browse your files</p>
              <input ref={fileInput} type="file" accept=".pdf,.docx" className="hidden" onChange={(e) => { upload(e.target.files[0]); e.target.value = ''; }} />
            </div>
            {progress !== null && (
              <div className="mt-4" role="status"><div className="mb-1 flex justify-between text-xs text-ink-500"><span>{progress < 100 ? 'Uploading' : 'Reading your resume'}…</span><span>{progress}%</span></div>
                <div className="h-2 overflow-hidden rounded-full bg-ink-100"><div className="h-full rounded-full bg-violet-600 transition-all" style={{ width: `${progress}%` }} /></div></div>
            )}
            {resume && progress === null && (
              <div className="mt-4 flex items-center gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3">
                <FileText className="h-5 w-5 text-emerald-700" /><span className="min-w-0 flex-1 truncate text-sm font-medium text-emerald-900">{resume.filename}</span>
                <button onClick={() => setResume(null)} aria-label="Remove selected resume" className="text-emerald-700 hover:text-emerald-900"><X className="h-4 w-4" /></button>
              </div>
            )}
            {existing.length > 0 && !resume && (
              <div className="mt-6"><label className="label" htmlFor="existing">Or use a resume you uploaded before</label>
                <select id="existing" className="input" defaultValue="" onChange={(e) => { const r = existing.find((x) => x.id === Number(e.target.value)); if (r) setResume({ id: r.id, filename: r.filename }); }}>
                  <option value="" disabled>Select a resume…</option>{existing.map((r) => <option key={r.id} value={r.id}>{r.filename}</option>)}
                </select></div>
            )}
          </div>
        )}

        {step === 2 && (
          <div>
            <h2 className="text-xl font-semibold">Which role are you applying for?</h2>
            <p className="mt-1 text-sm text-ink-500">Your skills are compared with what this role usually needs.</p>
            <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3" role="radiogroup" aria-label="Job role">
              {ROLES.map((r) => (
                <button key={r} role="radio" aria-checked={role === r} onClick={() => setRole(r)} className={`rounded-lg border px-3 py-3 text-left text-sm font-medium transition-colors ${role === r ? 'border-violet-600 bg-violet-50 text-violet-800 ring-1 ring-violet-600' : 'border-ink-200 bg-white text-ink-700 hover:border-violet-300'}`}>{r}</button>
              ))}
            </div>
            {role === 'Other' && <div className="mt-4"><label className="label" htmlFor="custom">Your job role</label><input id="custom" className="input" maxLength={100} value={customRole} onChange={(e) => setCustomRole(e.target.value)} placeholder="e.g. DevOps Engineer" autoFocus /></div>}
          </div>
        )}

        {step === 3 && (
          <div>
            <h2 className="text-xl font-semibold">Paste the job description</h2>
            <p className="mt-1 text-sm text-ink-500">Optional, but it makes the keyword match far more accurate.</p>
            <textarea className="input mt-5 h-56 resize-y disabled:bg-ink-50 disabled:text-ink-300" value={jd} disabled={skipJd} maxLength={15000} onChange={(e) => setJd(e.target.value)} placeholder="Paste the full job posting here: responsibilities, required skills, qualifications…" aria-label="Job description" />
            <label className="mt-3 flex cursor-pointer items-center gap-2.5 text-sm text-ink-700"><input type="checkbox" className="h-4 w-4 rounded border-ink-300 accent-violet-600" checked={skipJd} onChange={(e) => { setSkipJd(e.target.checked); setError(''); }} /> Continue without a job description</label>
          </div>
        )}

        {step === 4 && (
          <div>
            <h2 className="text-xl font-semibold">Ready to analyze</h2>
            <dl className="mt-5 divide-y divide-ink-100 rounded-lg border border-ink-100 text-sm">
              {[['Resume', resume?.filename], ['Job role', finalRole], ['Job description', skipJd ? 'Not provided' : `${jd.trim().length.toLocaleString()} characters`]].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 px-4 py-3"><dt className="text-ink-500">{k}</dt><dd className="truncate font-medium text-ink-900">{v}</dd></div>
              ))}
            </dl>
            <button className="btn-accent mt-6 w-full py-3 text-base" onClick={analyze}><ScanSearch className="h-5 w-5" /> Analyze My Resume</button>
          </div>
        )}

        <div className="mt-8 flex justify-between border-t border-ink-100 pt-5">
          <button className="btn-ghost" onClick={() => { setError(''); setStep(step - 1); }} disabled={step === 1}><ArrowLeft className="h-4 w-4" /> Back</button>
          {step < 4 && <button className="btn-primary" onClick={next} disabled={progress !== null}>Continue <ArrowRight className="h-4 w-4" /></button>}
        </div>
      </div>
    </>
  );
}
