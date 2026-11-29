import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { ArrowRight, FileText, GaugeCircle, ScanSearch, Target } from 'lucide-react';
import api, { errMsg } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { Alert, EmptyState, PageHeader, PageLoader } from '../components/ui.jsx';
import { fmtDate, scoreColor } from '../utils/format.js';
import useTitle from '../hooks/useTitle.js';

function Stat({ icon: Icon, label, value, hint }) {
  return (
    <div className="card p-5">
      <div className="flex items-center gap-2 text-sm text-ink-500"><Icon className="h-4 w-4 text-violet-600" /> {label}</div>
      <p className="mt-3 font-display text-4xl font-semibold text-ink-900">{value}</p>
      {hint && <p className="mt-1 truncate text-xs text-ink-400">{hint}</p>}
    </div>
  );
}

export default function Dashboard() {
  useTitle('Dashboard');
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([api.get('/analysis/history'), api.get('/resumes')])
      .then(([h, r]) => setData({ analyses: h.data.analyses, resumes: r.data.resumes }))
      .catch((e) => setError(errMsg(e)));
  }, []);

  if (error) return <Alert>{error}</Alert>;
  if (!data) return <PageLoader />;
  const { analyses, resumes } = data;
  const avgMatch = analyses.length ? Math.round(analyses.reduce((s, a) => s + a.matchScore, 0) / analyses.length) : null;
  const trend = [...analyses].reverse().slice(-8).map((a) => ({ name: fmtDate(a.createdAt), Overall: a.overallScore, ATS: a.atsScore, Match: a.matchScore }));

  return (
    <>
      <PageHeader title={`Welcome, ${user.fullName.split(' ')[0]}`} subtitle="Here is where your resume stands.">
        <Link to="/analyze" className="btn-accent"><ScanSearch className="h-4 w-4" /> Analyze New Resume</Link>
      </PageHeader>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat icon={ScanSearch} label="Resumes analyzed" value={analyses.length} hint={`${resumes.length} uploaded`} />
        <Stat icon={GaugeCircle} label="Latest ATS score" value={analyses[0] ? analyses[0].atsScore : '–'} hint={analyses[0]?.jobRole} />
        <Stat icon={Target} label="Average job match" value={avgMatch === null ? '–' : `${avgMatch}%`} hint={analyses.length ? `across ${analyses.length} analysis${analyses.length > 1 ? 'es' : ''}` : undefined} />
        <Stat icon={FileText} label="Latest overall score" value={analyses[0] ? analyses[0].overallScore : '–'} hint={analyses[0] && fmtDate(analyses[0].createdAt)} />
      </div>

      {analyses.length === 0 ? (
        <div className="card mt-6"><EmptyState icon={ScanSearch} title="No analyses yet" text="Upload your resume and choose a job role to get your first report." action={<Link to="/analyze" className="btn-accent">Analyze your first resume</Link>} /></div>
      ) : (
        <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <section className="card p-5">
            <h2 className="mb-4 text-lg font-semibold">Score trend</h2>
            {trend.length < 2 ? <p className="py-16 text-center text-sm text-ink-400">Analyze at least two resumes to see how your scores change.</p> : (
              <div className="h-64"><ResponsiveContainer width="100%" height="100%">
                <LineChart data={trend} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid stroke="#E6EAF3" vertical={false} /><XAxis dataKey="name" tick={{ fontSize: 11, fill: '#6C7A9E' }} /><YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#6C7A9E' }} />
                  <Tooltip /><Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
                  <Line type="monotone" dataKey="Overall" stroke="#0D1838" strokeWidth={2.5} dot={{ r: 3 }} />
                  <Line type="monotone" dataKey="ATS" stroke="#6455D6" strokeWidth={2} dot={{ r: 3 }} />
                  <Line type="monotone" dataKey="Match" stroke="#059669" strokeWidth={2} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer></div>
            )}
          </section>
          <section className="card p-5">
            <div className="mb-3 flex items-center justify-between"><h2 className="text-lg font-semibold">Recent analyses</h2><Link to="/history" className="text-sm font-medium text-violet-600 hover:underline">View all</Link></div>
            <ul className="divide-y divide-ink-100">
              {analyses.slice(0, 5).map((a) => (
                <li key={a.id}><Link to={`/analysis/${a.id}`} className="group flex items-center gap-3 py-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg font-display text-sm font-semibold text-white" style={{ background: scoreColor(a.overallScore) }}>{a.overallScore}</span>
                  <span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium text-ink-900">{a.jobRole}</span><span className="block truncate text-xs text-ink-400">{a.filename} · {fmtDate(a.createdAt)}</span></span>
                  <ArrowRight className="h-4 w-4 text-ink-300 transition-transform group-hover:translate-x-0.5" />
                </Link></li>
              ))}
            </ul>
          </section>
        </div>
      )}
    </>
  );
}
