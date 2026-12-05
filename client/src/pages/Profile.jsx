import { useEffect, useState } from 'react';
import { ArrowUpRight, CheckCircle2, FileText, Save, UploadCloud, UserRound } from 'lucide-react';
import api, { fileUrl, getErrorMessage } from '../api';
import { useAuth } from '../context/AuthContext';

export default function Profile() {
  const { user, refresh } = useAuth();
  const [form, setForm] = useState({ name: '', phone: '', location: '', bio: '', skills: '', education: '' });
  const [resumeUrl, setResumeUrl] = useState('');
  const [upload, setUpload] = useState(null);
  const [busy, setBusy] = useState(false);
  const [uploadBusy, setUploadBusy] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => { if (user) { setForm({ name: user.name || '', phone: user.phone || '', location: user.location || '', bio: user.bio || '', skills: (user.skills || []).join(', '), education: user.education || '' }); setResumeUrl(user.resumeUrl || ''); } }, [user]);

  const save = async e => {
    e.preventDefault(); setBusy(true); setError(''); setSuccess('');
    try { await api.put('/profile', { ...form, skills: form.skills.split(',').map(s=>s.trim()).filter(Boolean) }); await refresh(); setSuccess('Your profile has been updated.'); }
    catch (err) { setError(getErrorMessage(err)); }
    finally { setBusy(false); }
  };

  const uploadResume = async e => {
    e.preventDefault(); if (!upload) return setError('Choose a PDF resume first.');
    setUploadBusy(true); setError(''); setSuccess('');
    try { const body = new FormData(); body.append('resume', upload); const { data } = await api.post('/profile/resume', body); setResumeUrl(data.resumeUrl); await refresh(); setUpload(null); setSuccess('Resume uploaded successfully.'); }
    catch (err) { setError(getErrorMessage(err)); }
    finally { setUploadBusy(false); }
  };

  return <main className="dashboard-page container profile-page"><div className="dashboard-heading"><div><div className="eyebrow">YOUR ACCOUNT</div><h1>Profile <span>and settings.</span></h1><p>Keep your details current so the right people can get to know you.</p></div></div>
    {error && <div className="notice notice-error">{error}</div>}{success && <div className="notice notice-success">{success}</div>}
    <div className="profile-layout"><section className="dashboard-panel profile-form-panel"><div className="panel-heading"><div><div className="eyebrow">PERSONAL DETAILS</div><h2>Tell us about yourself</h2></div><span className="panel-icon"><UserRound size={21}/></span></div><form className="form-grid" onSubmit={save}><label className="field-label span-2">Full name<input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></label><label className="field-label">Email address<input value={user?.email || ''} disabled/><span className="field-hint">Email address cannot be changed.</span></label><label className="field-label">Phone number<input value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} placeholder="Optional"/></label><label className="field-label span-2">Location<input value={form.location} onChange={e=>setForm({...form,location:e.target.value})} placeholder="City, Country"/></label>{user?.role==='candidate' && <><label className="field-label span-2">Education<input value={form.education} onChange={e=>setForm({...form,education:e.target.value})} placeholder="e.g. BCA, 2nd year"/></label><label className="field-label span-2">Skills <span className="field-hint">Separate skills with commas</span><input value={form.skills} onChange={e=>setForm({...form,skills:e.target.value})} placeholder="React, Python, SQL…"/></label></>}<label className="field-label span-2">About you<textarea rows="5" maxLength="1000" value={form.bio} onChange={e=>setForm({...form,bio:e.target.value})} placeholder="A short introduction…"/></label><div className="span-2"><button className="button button-dark" disabled={busy}>{busy?'Saving…':'Save profile'} <Save size={16}/></button></div></form></section>
      {user?.role==='candidate' && <aside className="dashboard-panel resume-panel"><div className="panel-heading"><div><div className="eyebrow">YOUR RESUME</div><h2>PDF resume</h2></div><span className="panel-icon"><FileText size={21}/></span></div><p className="panel-description">Upload a current PDF resume (maximum 5 MB). It will be attached automatically when you apply to a job.</p>{resumeUrl ? <div className="resume-current"><div className="resume-file-icon"><FileText size={20}/></div><div><strong>Resume uploaded</strong><small>PDF document</small></div><a href={fileUrl(resumeUrl)} target="_blank" rel="noreferrer" className="icon-button"><ArrowUpRight size={17}/></a></div> : <div className="resume-empty"><UploadCloud size={26}/><strong>No resume uploaded yet</strong><small>PDF up to 5 MB</small></div>}<form onSubmit={uploadResume} className="upload-form"><label className="upload-drop"><UploadCloud size={20}/><span>{upload ? upload.name : 'Choose a PDF file'}</span><input type="file" accept="application/pdf,.pdf" onChange={e=>setUpload(e.target.files?.[0] || null)}/></label><button className="button button-dark button-full" disabled={uploadBusy || !upload}>{uploadBusy?'Uploading…':'Upload resume'} <ArrowUpRight size={16}/></button></form><div className="resume-tip"><CheckCircle2 size={16}/> Keep your resume clear, current and tailored to the roles you're applying for.</div></aside>}
    </div>
  </main>;
}
