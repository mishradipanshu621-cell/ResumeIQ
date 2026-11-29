import { useEffect, useState } from 'react';
import api, { errMsg } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { Alert, PageHeader, PageLoader, Spinner } from '../components/ui.jsx';
import PasswordInput from '../components/PasswordInput.jsx';
import { fmtDate } from '../utils/format.js';
import useTitle from '../hooks/useTitle.js';

export default function Profile() {
  useTitle('Profile');
  const { setUser } = useAuth();
  const [info, setInfo] = useState(null);
  const [form, setForm] = useState({ fullName: '', email: '' });
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState('');

  useEffect(() => {
    api.get('/profile').then((r) => { setInfo(r.data); setForm({ fullName: r.data.user.fullName, email: r.data.user.email }); }).catch((e) => setMsg({ kind: 'error', text: errMsg(e) }));
  }, []);

  const save = async (payload, which, success) => {
    setBusy(which); setMsg(null);
    try { const { data } = await api.put('/profile', payload); setUser(data.user); setInfo((i) => ({ ...i, user: data.user })); setMsg({ kind: 'success', text: success }); return true; }
    catch (e) { setMsg({ kind: 'error', text: errMsg(e) }); return false; }
    finally { setBusy(''); }
  };

  const saveDetails = (e) => { e.preventDefault(); if (form.fullName.trim().length < 2) return setMsg({ kind: 'error', text: 'Enter your full name.' }); save(form, 'details', 'Profile updated.'); };
  const savePassword = async (e) => {
    e.preventDefault();
    if (!pw.currentPassword) return setMsg({ kind: 'error', text: 'Enter your current password.' });
    if (pw.newPassword.length < 8 || !/[A-Za-z]/.test(pw.newPassword) || !/\d/.test(pw.newPassword)) return setMsg({ kind: 'error', text: 'New password needs 8+ characters with a letter and a number.' });
    if (pw.newPassword !== pw.confirm) return setMsg({ kind: 'error', text: 'New passwords do not match.' });
    if (await save({ ...form, currentPassword: pw.currentPassword, newPassword: pw.newPassword }, 'password', 'Password changed.')) setPw({ currentPassword: '', newPassword: '', confirm: '' });
  };

  if (!info) return msg ? <Alert>{msg.text}</Alert> : <PageLoader />;
  return (
    <>
      <PageHeader title="Profile" subtitle={`Member since ${fmtDate(info.user.createdAt)} · ${info.stats.resumes} resumes · ${info.stats.analyses} analyses`} />
      <div className="mx-auto max-w-xl space-y-6">
        {msg && <Alert kind={msg.kind} onClose={() => setMsg(null)}>{msg.text}</Alert>}
        <form onSubmit={saveDetails} className="card space-y-4 p-6" noValidate>
          <h2 className="text-lg font-semibold">Account details</h2>
          <div><label className="label" htmlFor="pn">Full name</label><input id="pn" className="input" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} /></div>
          <div><label className="label" htmlFor="pe">Email</label><input id="pe" type="email" className="input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
          <button className="btn-primary" disabled={busy === 'details'}>{busy === 'details' && <Spinner className="h-4 w-4" />} Save changes</button>
        </form>
        <form onSubmit={savePassword} className="card space-y-4 p-6" noValidate>
          <h2 className="text-lg font-semibold">Change password</h2>
          <div><label className="label" htmlFor="cp">Current password</label><PasswordInput id="cp" value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} autoComplete="current-password" /></div>
          <div><label className="label" htmlFor="np">New password</label><PasswordInput id="np" value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} autoComplete="new-password" /></div>
          <div><label className="label" htmlFor="cf">Confirm new password</label><PasswordInput id="cf" value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} autoComplete="new-password" /></div>
          <button className="btn-primary" disabled={busy === 'password'}>{busy === 'password' && <Spinner className="h-4 w-4" />} Update password</button>
        </form>
      </div>
    </>
  );
}
