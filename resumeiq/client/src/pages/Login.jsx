import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import AuthShell from '../components/AuthShell.jsx';
import PasswordInput from '../components/PasswordInput.jsx';
import { Alert, Spinner } from '../components/ui.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { errMsg } from '../services/api.js';
import useTitle from '../hooks/useTitle.js';

export default function Login() {
  useTitle('Log in');
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S{2,}$/.test(form.email.trim())) return setError('Enter a valid email address.');
    if (!form.password) return setError('Enter your password.');
    setBusy(true); setError('');
    try { await login(form.email.trim(), form.password); navigate(location.state?.from || '/dashboard', { replace: true }); }
    catch (err) { setError(errMsg(err)); setBusy(false); }
  };

  return (
    <AuthShell title="Welcome back" subtitle="Log in to see your reports and analyze a new resume." footer={<>New to ResumeIQ? <Link to="/register" className="font-medium text-violet-600 hover:underline">Create an account</Link></>}>
      <form onSubmit={submit} className="space-y-4" noValidate>
        {error && <Alert>{error}</Alert>}
        <div><label className="label" htmlFor="email">Email</label><input id="email" type="email" className="input" value={form.email} onChange={set('email')} autoComplete="email" placeholder="you@college.edu" /></div>
        <div><label className="label" htmlFor="password">Password</label><PasswordInput id="password" value={form.password} onChange={set('password')} autoComplete="current-password" /></div>
        <button className="btn-primary w-full" disabled={busy}>{busy && <Spinner className="h-4 w-4" />} Log in</button>
      </form>
    </AuthShell>
  );
}
