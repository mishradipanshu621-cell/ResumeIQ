import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText, ScanSearch, Trash2, UploadCloud } from 'lucide-react';
import api, { errMsg } from '../services/api.js';
import { Alert, ConfirmDialog, EmptyState, PageHeader, PageLoader } from '../components/ui.jsx';
import { fmtDate } from '../utils/format.js';
import useTitle from '../hooks/useTitle.js';

export default function Resumes() {
  useTitle('My resumes');
  const [list, setList] = useState(null);
  const [error, setError] = useState('');
  const [toDelete, setToDelete] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => { api.get('/resumes').then((r) => setList(r.data.resumes)).catch((e) => setError(errMsg(e))); }, []);

  const remove = async () => {
    setBusy(true);
    try { await api.delete(`/resumes/${toDelete.id}`); setList((l) => l.filter((x) => x.id !== toDelete.id)); setToDelete(null); }
    catch (e) { setError(errMsg(e)); setToDelete(null); }
    finally { setBusy(false); }
  };

  if (!list) return error ? <Alert>{error}</Alert> : <PageLoader />;
  return (
    <>
      <PageHeader title="My resumes" subtitle="Resumes you have uploaded. Only the extracted text is stored, not the original file."><Link to="/analyze" className="btn-accent"><UploadCloud className="h-4 w-4" /> Upload new</Link></PageHeader>
      {error && <div className="mb-4"><Alert onClose={() => setError('')}>{error}</Alert></div>}
      {list.length === 0 ? (
        <div className="card"><EmptyState icon={FileText} title="No resumes uploaded" text="Upload a PDF or DOCX resume to get started." action={<Link to="/analyze" className="btn-accent">Upload a resume</Link>} /></div>
      ) : (
        <div className="card divide-y divide-ink-100">
          {list.map((r) => (
            <div key={r.id} className="flex flex-wrap items-center gap-4 p-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-violet-50 text-violet-600"><FileText className="h-5 w-5" /></div>
              <div className="min-w-0 flex-1"><p className="truncate font-medium text-ink-900">{r.filename}</p><p className="text-xs text-ink-500">Uploaded {fmtDate(r.uploadedAt)} · {r.analysisCount} analysis{r.analysisCount === 1 ? '' : 'es'}</p></div>
              <div className="flex gap-2"><Link to={`/analyze?resume=${r.id}`} className="btn-ghost px-3 py-1.5"><ScanSearch className="h-4 w-4" /> Analyze</Link><button className="btn-ghost px-3 py-1.5 text-rose-700 hover:bg-rose-50" onClick={() => setToDelete(r)} aria-label={`Delete ${r.filename}`}><Trash2 className="h-4 w-4" /></button></div>
            </div>
          ))}
        </div>
      )}
      <ConfirmDialog open={!!toDelete} title="Delete this resume?" text={toDelete ? `"${toDelete.filename}" and its ${toDelete.analysisCount} saved report${toDelete.analysisCount === 1 ? '' : 's'} will be permanently deleted.` : ''} busy={busy} onConfirm={remove} onCancel={() => setToDelete(null)} />
    </>
  );
}
