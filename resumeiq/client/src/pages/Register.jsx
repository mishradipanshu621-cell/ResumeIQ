import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthShell from '../components/AuthShell.jsx';
import PasswordInput from '../components/PasswordInput.jsx';
import { Alert, Spinner } from '../components/ui.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { errMsg } from '../services/api.js';
import useTitle from '../hooks/useTitle.js';

export default function Register() {
  useTitle('Create account');
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ fullName: '', email: '', password: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const validate = () => {
    if (form.fullName.trim().length < 2) return 'Enter your full name.';
    if (!/^\S+@\S+\.\S{2,}$/.test(form.email.trim())) return 'Enter a valid email address.';
    if (form.password.length < 8) return 'Password must be at least 8 characters.';
    if (!/[A-Za-z]/.test(form.password) || !/\d/.test(form.password)) return 'Password must include at least one letter and one number.';
    if (form.password !== form.confirmPassword) return 'Passwords do not match.';
    return '';
  };

  const submit = async (e) => {
    e.preventDefault();
    const problem = validate();
    if (problem) return setError(problem);
    setBusy(true); setError('');
    try { await register({ ...form, fullName: form.fullName.trim(), email: form.email.trim() }); navigate('/dashboard', { replace: true }); }
    catch (err) { setError(errMsg(err)); setBusy(false); }
  };

  return (
    <AuthShell title="Create your account" subtitle="It takes a minute. No payment details needed." footer={<>Already registered? <Link to="/login" className="font-medium text-violet-600 hover:underline">Log in</Link></>}>
      <form onSubmit={submit} className="space-y-4" noValidate>
        {error && <Alert>{error}</Alert>}
        <div><label className="label" htmlFor="fullName">Full name</label><input id="fullName" className="input" value={form.fullName} onChange={set('fullName')} autoComplete="name" /></div>
        <div><label className="label" htmlFor="email">Email</label><input id="email" type="email" className="input" value={form.email} onChange={set('email')} autoComplete="email" placeholder="you@college.edu" /></div>
        <div><label className="label" htmlFor="password">Password</label><PasswordInput id="password" value={form.password} onChange={set('password')} autoComplete="new-password" placeholder="8+ characters, letters and numbers" /></div>
        <div><label className="label" htmlFor="confirmPassword">Confirm password</label><PasswordInput id="confirmPassword" value={form.confirmPassword} onChange={set('confirmPassword')} autoComplete="new-password" /></div>
        <button className="btn-primary w-full" disabled={busy}>{busy && <Spinner className="h-4 w-4" />} Create account</button>
      </form>
    </AuthShell>
  );
}
