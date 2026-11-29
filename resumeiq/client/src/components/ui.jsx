import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Loader2, X } from 'lucide-react';
import { scoreColor } from '../utils/format.js';

export function Logo({ light = false, to = '/' }) {
  return (
    <Link to={to} className="inline-flex items-center gap-2.5" aria-label="ResumeIQ home">
      <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true">
        <rect width="32" height="32" rx="8" fill={light ? '#FFFFFF' : '#0D1838'} />
        <path d="M10 8h8l5 5v11a1 1 0 0 1-1 1H10a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z" fill={light ? '#0D1838' : '#FFFFFF'} />
        <path d="M13 19l2.2 2.2L20 16.5" stroke="#6455D6" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className={`font-display text-xl font-semibold tracking-tight ${light ? 'text-white' : 'text-ink-900'}`}>ResumeIQ</span>
    </Link>
  );
}

export function Spinner({ className = 'h-5 w-5' }) {
  return <Loader2 className={`riq-spin ${className}`} aria-hidden="true" />;
}

export function PageLoader({ label = 'Loading' }) {
  return <div className="flex items-center justify-center gap-3 py-24 text-ink-400" role="status"><Spinner /> <span className="text-sm">{label}…</span></div>;
}

export function Alert({ kind = 'error', children, onClose }) {
  const ok = kind === 'success';
  return (
    <div role="alert" className={`flex items-start gap-2.5 rounded-lg border px-3.5 py-3 text-sm ${ok ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : kind === 'info' ? 'border-violet-200 bg-violet-50 text-ink-700' : 'border-rose-200 bg-rose-50 text-rose-800'}`}>
      {ok ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" /> : <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />}
      <div className="flex-1">{children}</div>
      {onClose && <button onClick={onClose} aria-label="Dismiss" className="opacity-60 hover:opacity-100"><X className="h-4 w-4" /></button>}
    </div>
  );
}

export function EmptyState({ icon: Icon, title, text, action }) {
  return (
    <div className="flex flex-col items-center px-6 py-14 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-violet-50 text-violet-600"><Icon className="h-6 w-6" /></div>
      <h3 className="text-lg font-semibold">{title}</h3>
      <p className="mt-1.5 max-w-sm text-sm text-ink-500">{text}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function PageHeader({ title, subtitle, children }) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-semibold sm:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-ink-500">{subtitle}</p>}
      </div>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </div>
  );
}

export function Chip({ children, tone = 'neutral' }) {
  const tones = { neutral: 'bg-ink-50 text-ink-700 border-ink-100', good: 'bg-emerald-50 text-emerald-800 border-emerald-100', bad: 'bg-rose-50 text-rose-800 border-rose-100', accent: 'bg-violet-50 text-violet-700 border-violet-100', warn: 'bg-amber-50 text-amber-800 border-amber-100' };
  return <span className={`inline-flex items-center rounded-md border px-2.5 py-1 text-xs font-medium ${tones[tone]}`}>{children}</span>;
}

export function StatusBadge({ status }) {
  const map = { strong: ['good', 'Strong'], adequate: ['warn', 'Adequate'], weak: ['bad', 'Weak'], missing: ['bad', 'Missing'] };
  const [tone, label] = map[status] || map.weak;
  return <Chip tone={tone}>{label}</Chip>;
}

export function Bar({ value, className = '' }) {
  const [w, setW] = useState(0);
  useEffect(() => { const t = setTimeout(() => setW(value), 60); return () => clearTimeout(t); }, [value]);
  return (
    <div className={`h-2 w-full overflow-hidden rounded-full bg-ink-100 ${className}`} role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
      <div className="h-full rounded-full transition-[width] duration-700 ease-out" style={{ width: `${w}%`, background: scoreColor(value) }} />
    </div>
  );
}

export function ScoreRing({ value, size = 120, stroke = 10, label, className = '' }) {
  const [v, setV] = useState(0);
  useEffect(() => { const t = setTimeout(() => setV(value), 80); return () => clearTimeout(t); }, [value]);
  const r = (size - stroke) / 2; const c = 2 * Math.PI * r;
  return (
    <div className={`flex flex-col items-center ${className}`}>
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90" role="img" aria-label={`${label || 'Score'}: ${value} out of 100`}>
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#E6EAF3" strokeWidth={stroke} />
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={scoreColor(value)} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - v / 100)} style={{ transition: 'stroke-dashoffset 1s ease-out' }} />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-display font-semibold text-ink-900" style={{ fontSize: size * 0.3 }}>{value}</span>
        </div>
      </div>
      {label && <span className="mt-2 text-sm font-medium text-ink-600">{label}</span>}
    </div>
  );
}

export function ConfirmDialog({ open, title, text, confirmLabel = 'Delete', busy, onConfirm, onCancel }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && onCancel();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onCancel]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink-950/50 p-4" onClick={onCancel}>
      <div role="dialog" aria-modal="true" aria-label={title} className="w-full max-w-sm rounded-xl bg-white p-6" onClick={(e) => e.stopPropagation()}>
        <h3 className="text-lg font-semibold">{title}</h3>
        <p className="mt-2 text-sm text-ink-500">{text}</p>
        <div className="mt-6 flex justify-end gap-2">
          <button className="btn-ghost" onClick={onCancel}>Cancel</button>
          <button className="btn-danger" onClick={onConfirm} disabled={busy}>{busy && <Spinner className="h-4 w-4" />}{confirmLabel}</button>
        </div>
      </div>
    </div>
  );
}
