import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { ArrowDown, ArrowUp, GitCompare, History as HistoryIcon, Minus, Trash2 } from 'lucide-react';
import api, { errMsg } from '../services/api.js';
import { Alert, Chip, ConfirmDialog, EmptyState, PageHeader, PageLoader } from '../components/ui.jsx';
import { fmtDate, scoreColor } from '../utils/format.js';
import useTitle from '../hooks/useTitle.js';

function Delta({ a, b }) {
  const d = b - a;
  const Icon = d > 0 ? ArrowUp : d < 0 ? ArrowDown : Minus;
  return <span className={`inline-flex items-center gap-1 font-medium ${d > 0 ? 'text-emerald-700' : d < 0 ? 'text-rose-700' : 'text-ink-400'}`}><Icon className="h-3.5 w-3.5" />{d > 0 ? '+' : ''}{d}</span>;
}

export default function History() {
  useTitle('Analysis history');
  const [list, setList] = useState(null);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState([]);
  const [toDelete, setToDelete] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => { api.get('/analysis/history').then((r) => setList(r.data.analyses)).catch((e) => setError(errMsg(e))); }, []);

  const toggle = (id) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : s.length >= 2 ? [s[1], id] : [...s, id]));
  const remove = async () => {
    setBusy(true);
    try { await api.delete(`/analysis/${toDelete.id}`); setList((l) => l.filter((x) => x.id !== toDelete.id)); setSelected((s) => s.filter((x) => x !== toDelete.id)); setToDelete(null); }
    catch (e) { setError(errMsg(e)); setToDelete(null); }
    finally { setBusy(false); }
  };

  if (!list) return error ? <Alert>{error}</Alert> : <PageLoader />;
  const pair = selected.map((id) => list.find((x) => x.id === id)).filter(Boolean).sort((a, b) => a.id - b.id);
  const trend = [...list].reverse().map((a) => ({ name: fmtDate(a.createdAt), Overall: a.overallScore, ATS: a.atsScore, Match: a.matchScore }));

  return (
    <>
      <PageHeader title="Analysis history" subtitle="Every report you have generated. Select two to compare." />
      {error && <div className="mb-4"><Alert onClose={() => setError('')}>{error}</Alert></div>}
      {list.length === 0 ? (
        <div className="card"><EmptyState icon={HistoryIcon} title="No reports yet" text="Your analyses will appear here so you can reopen them and track progress." action={<Link to="/analyze" className="btn-accent">Analyze a resume</Link>} /></div>
      ) : (
        <div className="space-y-6">
          {trend.length > 1 && (
            <section className="card p-5"><h2 className="mb-3 text-lg font-semibold">Scores over time</h2>
              <div className="h-60"><ResponsiveContainer width="100%" height="100%"><LineChart data={trend} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}><CartesianGrid stroke="#E6EAF3" vertical={false} /><XAxis dataKey="name" tick={{ fontSize: 11, fill: '#6C7A9E' }} /><YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#6C7A9E' }} /><Tooltip /><Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
                <Line type="monotone" dataKey="Overall" stroke="#0D1838" strokeWidth={2.5} dot={{ r: 3 }} /><Line type="monotone" dataKey="ATS" stroke="#6455D6" strokeWidth={2} dot={{ r: 3 }} /><Line type="monotone" dataKey="Match" stroke="#059669" strokeWidth={2} dot={{ r: 3 }} /></LineChart></ResponsiveContainer></div></section>
          )}

          {pair.length === 2 && (
            <section className="card border-violet-200 p-5"><h2 className="mb-3 flex items-center gap-2 text-lg font-semibold"><GitCompare className="h-5 w-5 text-violet-600" /> Comparison</h2>
              <div className="overflow-x-auto"><table className="w-full min-w-[480px] text-sm"><thead><tr className="text-left text-ink-500"><th className="pb-2 font-medium">Score</th><th className="pb-2 font-medium">{fmtDate(pair[0].createdAt)} · {pair[0].jobRole}</th><th className="pb-2 font-medium">{fmtDate(pair[1].createdAt)} · {pair[1].jobRole}</th><th className="pb-2 font-medium">Change</th></tr></thead>
                <tbody className="divide-y divide-ink-100">{[['Overall', 'overallScore'], ['ATS', 'atsScore'], ['Job match', 'matchScore']].map(([l, k]) => <tr key={k}><td className="py-2.5 font-medium">{l}</td><td>{pair[0][k]}</td><td>{pair[1][k]}</td><td><Delta a={pair[0][k]} b={pair[1][k]} /></td></tr>)}</tbody></table></div>
              {pair[0].jobRole !== pair[1].jobRole && <p className="mt-3 text-xs text-ink-500">These reports target different roles, so the job match scores are not directly comparable.</p>}
            </section>
          )}

          <section className="card divide-y divide-ink-100">
            {list.map((a) => (
              <div key={a.id} className="flex flex-wrap items-center gap-4 p-4">
                <input type="checkbox" aria-label={`Select ${a.jobRole} report from ${fmtDate(a.createdAt)} to compare`} className="h-4 w-4 rounded accent-violet-600" checked={selected.includes(a.id)} onChange={() => toggle(a.id)} />
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg font-display font-semibold text-white" style={{ background: scoreColor(a.overallScore) }}>{a.overallScore}</span>
                <Link to={`/analysis/${a.id}`} className="min-w-0 flex-1 hover:underline"><span className="block truncate font-medium text-ink-900">{a.jobRole}</span><span className="block truncate text-xs text-ink-500">{a.filename} · {fmtDate(a.createdAt)}</span></Link>
                <div className="hidden gap-2 sm:flex"><Chip>ATS {a.atsScore}</Chip><Chip>Match {a.matchScore}%</Chip><Chip tone={a.engine === 'gemini' ? 'accent' : 'neutral'}>{a.engine === 'gemini' ? 'AI' : 'Rule-based'}</Chip></div>
                <div className="flex gap-2"><Link to={`/analysis/${a.id}`} className="btn-ghost px-3 py-1.5">Open</Link><button className="btn-ghost px-3 py-1.5 text-rose-700 hover:bg-rose-50" onClick={() => setToDelete(a)} aria-label={`Delete ${a.jobRole} report`}><Trash2 className="h-4 w-4" /></button></div>
              </div>
            ))}
          </section>
        </div>
      )}
      <ConfirmDialog open={!!toDelete} title="Delete this report?" text={toDelete ? `The ${toDelete.jobRole} report from ${fmtDate(toDelete.createdAt)} will be permanently removed. Your uploaded resume is kept.` : ''} busy={busy} onConfirm={remove} onCancel={() => setToDelete(null)} />
    </>
  );
}
