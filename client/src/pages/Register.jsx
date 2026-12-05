import { useState } from 'react';
import { ArrowUpRight, BriefcaseBusiness, GraduationCap, Mail, UserRound, LockKeyhole } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../api';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [role, setRole] = useState('candidate');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async e => {
    e.preventDefault(); setBusy(true); setError('');
    try { const user = await register({ ...form, role }); navigate(user.role === 'recruiter' ? '/recruiter' : '/candidate'); }
    catch (err) { setError(getErrorMessage(err)); }
    finally { setBusy(false); }
  };

  return <main className="auth-page"><div className="auth-container"><div className="auth-side auth-side-register"><Link className="brand" to="/"><span className="brand-mark"><BriefcaseBusiness size={19}/></span><span>launch<span className="brand-accent">pad</span></span></Link><div className="auth-quote"><span className="quote-mark">✳</span><h2>Big things<br />start <em>somewhere.</em></h2><p>Make your next step count. Your people and your possibilities are waiting.</p></div><div className="auth-side-bottom"><span>ONE PROFILE. MORE POSSIBILITIES.</span><span>✳</span></div></div><div className="auth-form-panel"><div className="auth-form-wrap"><div className="eyebrow">LET'S GET YOU STARTED</div><h1>Make an account.</h1><p className="auth-subtitle">A few details and you're on your way.</p>
      <div className="role-picker"><button type="button" className={role==='candidate'?'selected':''} onClick={()=>setRole('candidate')}><GraduationCap size={19}/><span><strong>I'm looking for work</strong><small>Candidate</small></span></button><button type="button" className={role==='recruiter'?'selected':''} onClick={()=>setRole('recruiter')}><BriefcaseBusiness size={19}/><span><strong>I'm hiring talent</strong><small>Recruiter</small></span></button></div>
      {error && <div className="notice notice-error">{error}</div>}
      <form className="form-stack" onSubmit={submit}><label className="field-label">Full name<div className="input-with-icon"><UserRound size={17}/><input required minLength="2" maxLength="80" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Your name" autoComplete="name"/></div></label><label className="field-label">Email address<div className="input-with-icon"><Mail size={17}/><input required type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="you@example.com" autoComplete="email"/></div></label><label className="field-label">Password<div className="input-with-icon"><LockKeyhole size={17}/><input required type="password" minLength="8" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} placeholder="At least 8 characters" autoComplete="new-password"/></div></label><button className="button button-dark button-full auth-submit" disabled={busy}>{busy?'Creating account…':'Create account'} <ArrowUpRight size={17}/></button></form>
      <p className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></p><p className="auth-terms">By continuing, you agree to use Launchpad respectfully and keep your account details secure.</p>
    </div></div></div></main>;
}
