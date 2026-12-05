import { useState } from 'react';
import { ArrowUpRight, BriefcaseBusiness, LockKeyhole, Mail } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../api';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const submit = async e => {
    e.preventDefault(); setBusy(true); setError('');
    try { const user = await login(form); const fallback = user.role === 'admin' ? '/admin' : user.role === 'recruiter' ? '/recruiter' : '/candidate'; navigate(location.state?.from?.pathname || fallback, { replace: true }); }
    catch (err) { setError(getErrorMessage(err)); }
    finally { setBusy(false); }
  };

  return <main className="auth-page"><div className="auth-container"><div className="auth-side"><Link className="brand" to="/"><span className="brand-mark"><BriefcaseBusiness size={19}/></span><span>launch<span className="brand-accent">pad</span></span></Link><div className="auth-quote"><span className="quote-mark">“</span><h2>Make room for<br />what's <em>next.</em></h2><p>Good opportunities are out there. Let's help you find yours.</p></div><div className="auth-side-bottom"><span>YOUR WORK. YOUR WAY. YOUR NEXT CHAPTER.</span><span>✳</span></div></div><div className="auth-form-panel"><div className="auth-form-wrap"><div className="eyebrow">WELCOME BACK</div><h1>Good to see you.</h1><p className="auth-subtitle">Sign in to pick up right where you left off.</p>
      {error && <div className="notice notice-error">{error}</div>}
      <form className="form-stack" onSubmit={submit}><label className="field-label">Email address<div className="input-with-icon"><Mail size={17}/><input required type="email" autoComplete="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="you@example.com"/></div></label><label className="field-label">Password<div className="input-with-icon"><LockKeyhole size={17}/><input required type={showPassword?'text':'password'} autoComplete="current-password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} placeholder="Your password"/><button type="button" className="inline-toggle" onClick={()=>setShowPassword(v=>!v)}>{showPassword?'Hide':'Show'}</button></div></label><button className="button button-dark button-full auth-submit" disabled={busy}>{busy?'Signing in…':'Sign in'} <ArrowUpRight size={17}/></button></form>
      <p className="auth-switch">New to Launchpad? <Link to="/register">Create an account</Link></p>
      <div className="auth-demo"><strong>Demo access</strong><span>Candidate, Recruiter and Admin demo accounts are listed in the project README.</span></div>
    </div></div></div></main>;
}
