import { useEffect, useState } from 'react';
import { ArrowUpRight, BriefcaseBusiness, Building2, ClipboardList, Plus, Save, Trash2, Users } from 'lucide-react';
import api, { fileUrl, getErrorMessage } from '../api';
import { useAuth } from '../context/AuthContext';
import StatCard from '../components/StatCard';

const emptyCompany = { name: '', description: '', website: '', location: '' };
const emptyJob = { title: '', description: '', location: '', type: 'Internship', workplace: 'Hybrid', experienceLevel: 'Fresher', salaryMin: '', salaryMax: '', skills: '', eligibility: '', deadline: '', status: 'Open' };

export default function RecruiterDashboard() {
  const { user } = useAuth();
  const [company, setCompany] = useState(emptyCompany);
  const [hasCompany, setHasCompany] = useState(false);
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [noteDrafts, setNoteDrafts] = useState({});
  const [savingNoteId, setSavingNoteId] = useState(null);
  const [selectedJob, setSelectedJob] = useState(null);
  const [companyBusy, setCompanyBusy] = useState(false);
  const [jobBusy, setJobBusy] = useState(false);
  const [jobFormOpen, setJobFormOpen] = useState(false);
  const [editingJobId, setEditingJobId] = useState(null);
  const [jobForm, setJobForm] = useState(emptyJob);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const refresh = async () => {
    const [{ data: companyData }, { data: jobData }] = await Promise.all([api.get('/companies/me'), api.get('/jobs/mine')]);
    if (companyData.company) { setCompany(companyData.company); setHasCompany(true); }
    setJobs(jobData.jobs);
  };
  useEffect(() => { refresh().catch(err => setError(getErrorMessage(err))); }, []);

  const saveCompany = async e => {
    e.preventDefault(); setCompanyBusy(true); setError(''); setSuccess('');
    try { const { data } = await api.put('/companies/me', company); setCompany(data.company); setHasCompany(true); setSuccess('Company profile saved. You can now publish jobs.'); }
    catch (err) { setError(getErrorMessage(err)); }
    finally { setCompanyBusy(false); }
  };

  const saveJob = async e => {
    e.preventDefault(); setJobBusy(true); setError(''); setSuccess('');
    const jobData = {
      ...jobForm,
      salaryMin: jobForm.salaryMin === '' ? null : Number(jobForm.salaryMin),
      salaryMax: jobForm.salaryMax === '' ? null : Number(jobForm.salaryMax),
      deadline: jobForm.deadline || null,
      skills: jobForm.skills.split(',').map(s => s.trim()).filter(Boolean)
    };
    try {
      if (editingJobId) {
        await api.put(`/jobs/${editingJobId}`, jobData);
        setSuccess('Your job listing has been updated.');
      } else {
        await api.post('/jobs', jobData);
        setSuccess('Your opportunity is live. Candidates can now find it.');
      }
      setJobForm(emptyJob); setEditingJobId(null); setJobFormOpen(false); await refresh();
    } catch (err) { setError(getErrorMessage(err)); }
    finally { setJobBusy(false); }
  };

  const editJob = job => {
    setEditingJobId(job._id);
    setJobForm({
      title: job.title || '', description: job.description || '', location: job.location || '',
      type: job.type || 'Internship', workplace: job.workplace || 'On-site',
      experienceLevel: job.experienceLevel || 'Fresher',
      salaryMin: job.salaryMin ?? '', salaryMax: job.salaryMax ?? '',
      skills: (job.skills || []).join(', '), eligibility: job.eligibility || '',
      deadline: job.deadline ? new Date(job.deadline).toISOString().slice(0, 10) : '',
      status: job.status || 'Open'
    });
    setJobFormOpen(true);
    document.getElementById('job-form-panel')?.scrollIntoView({ behavior: 'smooth' });
  };

  const cancelJobForm = () => {
    setJobForm(emptyJob); setEditingJobId(null); setJobFormOpen(false);
  };

  const viewApplications = async job => {
    setError(''); setSelectedJob(job); setApplications([]);
    try {
      const { data } = await api.get(`/applications/job/${job._id}`);
      setApplications(data.applications);
      setNoteDrafts(Object.fromEntries(data.applications.map(app => [app._id, app.recruiterNotes || ''])));
    } catch (err) { setError(getErrorMessage(err)); }
  };

  const changeStatus = async (applicationId, status) => {
    try {
      await api.patch(`/applications/${applicationId}/status`, { status });
      const { data } = await api.get(`/applications/job/${selectedJob._id}`); setApplications(data.applications);
      setSuccess('Application status updated. The candidate has been notified.');
    } catch (err) { setError(getErrorMessage(err)); }
  };

  const saveApplicationNotes = async application => {
    setSavingNoteId(application._id); setError(''); setSuccess('');
    try {
      const recruiterNotes = noteDrafts[application._id] ?? application.recruiterNotes ?? '';
      const { data } = await api.patch(`/applications/${application._id}/notes`, { recruiterNotes });
      setApplications(current => current.map(item => item._id === application._id ? { ...item, recruiterNotes: data.application.recruiterNotes } : item));
      setNoteDrafts(current => ({ ...current, [application._id]: data.application.recruiterNotes }));
      setSuccess('Private recruiter notes saved. Candidates cannot see these notes.');
    } catch (err) { setError(getErrorMessage(err)); }
    finally { setSavingNoteId(null); }
  };

  const deleteJob = async job => {
    if (!window.confirm(`Delete “${job.title}”? This also removes its applications.`)) return;
    try { await api.delete(`/jobs/${job._id}`); if (selectedJob?._id === job._id) { setSelectedJob(null); setApplications([]); } await refresh(); setSuccess('Job listing deleted.'); }
    catch (err) { setError(getErrorMessage(err)); }
  };

  const totalApplicants = jobs.reduce((sum, job) => sum + (job.applicationCount || 0), 0);

  return <main className="dashboard-page container"><div className="dashboard-heading"><div><div className="eyebrow">RECRUITER WORKSPACE</div><h1>Welcome, {user?.name?.split(' ')[0]}. <span>Let's find great people.</span></h1><p>Manage your company profile, publish openings and meet your next teammate.</p></div><button className="button button-dark" onClick={() => { if (jobFormOpen) cancelJobForm(); else setJobFormOpen(true); }} disabled={!hasCompany || company.isActive === false}><Plus size={17}/>{jobFormOpen ? 'Close form' : 'Post a job'}</button></div>
    {error && <div className="notice notice-error dismissible">{error}<button onClick={()=>setError('')}>×</button></div>}{success && <div className="notice notice-success dismissible">{success}<button onClick={()=>setSuccess('')}>×</button></div>}
    {hasCompany && company.isActive === false && <div className="notice notice-error">Your company profile is currently disabled by an administrator. You can edit your details, but cannot publish or reopen job listings until it is re-enabled.</div>}
    <div className="stats-grid"><StatCard label="Published roles" value={jobs.length} note="Across your company" icon={BriefcaseBusiness}/><StatCard label="Total applicants" value={totalApplicants} note="People interested in your roles" icon={Users}/><StatCard label="Open opportunities" value={jobs.filter(j=>j.status==='Open').length} note="Currently accepting applications" icon={ClipboardList}/></div>

    {!hasCompany || !company.name ? <section className="dashboard-panel company-setup"><div className="panel-heading"><div><div className="eyebrow">FIRST, A QUICK INTRODUCTION</div><h2>Set up your company profile</h2><p className="panel-description">Candidates want to know who's behind the opportunity. Add a few details before publishing your first role.</p></div><span className="panel-icon"><Building2 size={22}/></span></div><form className="form-grid" onSubmit={saveCompany}><label className="field-label span-2">Company name<input required value={company.name} onChange={e=>setCompany({...company,name:e.target.value})} placeholder="e.g. Northstar Technologies"/></label><label className="field-label">Location<input value={company.location} onChange={e=>setCompany({...company,location:e.target.value})} placeholder="Gurugram, India"/></label><label className="field-label">Website<input type="url" value={company.website} onChange={e=>setCompany({...company,website:e.target.value})} placeholder="https://yourcompany.com"/></label><label className="field-label span-2">About your company<textarea rows="4" maxLength="2000" value={company.description} onChange={e=>setCompany({...company,description:e.target.value})} placeholder="What does your team do? What makes it a great place to work?"/></label><div className="span-2"><button className="button button-dark" disabled={companyBusy}>{companyBusy?'Saving…':'Save company profile'} <Save size={16}/></button></div></form></section> : <section className="dashboard-panel company-strip"><div className="company-mark company-mark-large">{company.name.slice(0,1).toUpperCase()}</div><div className="company-strip-copy"><div className="eyebrow">YOUR COMPANY</div><h2>{company.name}</h2><p>{company.location || 'Location not added'} {company.website && `· ${company.website}`}</p></div><button className="button button-outline" onClick={()=>document.getElementById('company-editor')?.scrollIntoView({behavior:'smooth'})}>Edit profile</button></section>}

    {jobFormOpen && <section className="dashboard-panel" id="job-form-panel"><div className="panel-heading"><div><div className="eyebrow">{editingJobId ? 'EDIT OPPORTUNITY' : 'NEW OPPORTUNITY'}</div><h2>{editingJobId ? 'Update this listing' : 'Publish a job or internship'}</h2></div></div><form className="form-grid" onSubmit={saveJob}><label className="field-label span-2">Job title<input required maxLength="120" value={jobForm.title} onChange={e=>setJobForm({...jobForm,title:e.target.value})} placeholder="e.g. Frontend Developer Intern"/></label><label className="field-label">Job type<select value={jobForm.type} onChange={e=>setJobForm({...jobForm,type:e.target.value})}><option>Internship</option><option>Full-time</option><option>Part-time</option><option>Contract</option></select></label><label className="field-label">Workplace<select value={jobForm.workplace} onChange={e=>setJobForm({...jobForm,workplace:e.target.value})}><option>Remote</option><option>Hybrid</option><option>On-site</option></select></label><label className="field-label">Location<input required value={jobForm.location} onChange={e=>setJobForm({...jobForm,location:e.target.value})} placeholder="Gurugram, India"/></label><label className="field-label">Experience level<select value={jobForm.experienceLevel} onChange={e=>setJobForm({...jobForm,experienceLevel:e.target.value})}><option>Fresher</option><option>Entry-level</option><option>1-3 years</option><option>3+ years</option></select></label><label className="field-label">Minimum salary / stipend (₹)<input type="number" min="0" value={jobForm.salaryMin} onChange={e=>setJobForm({...jobForm,salaryMin:e.target.value})} placeholder="e.g. 12000"/></label><label className="field-label">Maximum salary / stipend (₹)<input type="number" min="0" value={jobForm.salaryMax} onChange={e=>setJobForm({...jobForm,salaryMax:e.target.value})} placeholder="e.g. 18000"/></label><label className="field-label">Application deadline<input type="date" min={new Date().toISOString().slice(0,10)} value={jobForm.deadline} onChange={e=>setJobForm({...jobForm,deadline:e.target.value})}/></label>{editingJobId && <label className="field-label">Listing status<select value={jobForm.status} onChange={e=>setJobForm({...jobForm,status:e.target.value})}><option>Open</option><option>Closed</option></select></label>}<label className="field-label">Required skills <span className="field-hint">Separate with commas</span><input value={jobForm.skills} onChange={e=>setJobForm({...jobForm,skills:e.target.value})} placeholder="React, JavaScript, CSS"/></label><label className="field-label span-2">Job description<textarea required rows="5" maxLength="8000" value={jobForm.description} onChange={e=>setJobForm({...jobForm,description:e.target.value})} placeholder="Describe the role, responsibilities and what the candidate will work on…"/></label><label className="field-label span-2">Eligibility / requirements<textarea rows="3" maxLength="1000" value={jobForm.eligibility} onChange={e=>setJobForm({...jobForm,eligibility:e.target.value})} placeholder="Education, experience, or other requirements…"/></label><div className="span-2 form-actions"><button className="button button-dark" disabled={jobBusy}>{jobBusy ? 'Saving…' : editingJobId ? 'Save changes' : 'Publish opportunity'} <ArrowUpRight size={17}/></button><button type="button" className="button button-outline" onClick={cancelJobForm}>Cancel</button></div></form></section>}

    <section className="dashboard-panel"><div className="panel-heading"><div><div className="eyebrow">YOUR OPENINGS</div><h2>Job listings</h2></div><span className="panel-count">{jobs.length} total</span></div>{jobs.length ? <div className="recruiter-job-list">{jobs.map(job=><div className="recruiter-job-row" key={job._id}><div className="company-mark">{job.title.slice(0,1).toUpperCase()}</div><div className="recruiter-job-copy"><strong>{job.title}</strong><span>{job.location} · {job.type} · {job.workplace}</span></div><span className={`status-pill ${job.status==='Open'?'status-shortlisted':'status-rejected'}`}>{job.status}</span><span className="applicant-count"><Users size={15}/>{job.applicationCount || 0} applicants</span><button className="button button-outline button-small" onClick={()=>editJob(job)}>Edit</button><button className="button button-outline button-small" onClick={()=>viewApplications(job)}>View applicants</button><button className="icon-button danger-icon" title="Delete job" onClick={()=>deleteJob(job)}><Trash2 size={16}/></button></div>)}</div> : <div className="empty-state compact-empty"><div className="empty-state-icon"><BriefcaseBusiness size={23}/></div><h3>Your first opportunity starts here</h3><p>Create a listing and start meeting people who could be a great fit.</p>{hasCompany && <button className="button button-dark" onClick={()=>setJobFormOpen(true)}>Post your first job <Plus size={16}/></button>}</div>}</section>

    {selectedJob && <section className="dashboard-panel"><div className="panel-heading"><div><div className="eyebrow">APPLICANT REVIEW</div><h2>{selectedJob.title}</h2><p className="panel-description">Review candidate profiles and update their application status. Candidates receive an in-app notification.</p></div><button className="button button-outline button-small" onClick={()=>{setSelectedJob(null);setApplications([])}}>Close</button></div>{applications.length ? <div className="table-wrap"><table className="data-table"><thead><tr><th>CANDIDATE</th><th>SKILLS / EDUCATION</th><th>RESUME</th><th>APPLIED</th><th>STATUS</th><th>PRIVATE RECRUITER NOTES</th></tr></thead><tbody>{applications.map(app=><tr key={app._id}><td><strong>{app.candidate?.name || 'Candidate'}</strong><small>{app.candidate?.email}</small></td><td><span>{(app.candidate?.skills || []).slice(0,5).join(', ') || app.candidate?.education || '—'}</span></td><td>{app.resumeUrl ? <a className="table-link" href={fileUrl(app.resumeUrl)} target="_blank" rel="noreferrer">Open PDF <ArrowUpRight size={13}/></a> : '—'}</td><td>{new Date(app.createdAt).toLocaleDateString('en-IN')}</td><td><select className="status-select" value={app.status} onChange={e=>changeStatus(app._id,e.target.value)}><option>Applied</option><option>Shortlisted</option><option>Interview</option><option>Rejected</option></select></td><td className="notes-cell"><textarea rows="2" maxLength="2000" value={noteDrafts[app._id] ?? app.recruiterNotes ?? ''} onChange={e=>setNoteDrafts(current=>({...current,[app._id]:e.target.value}))} placeholder="Internal notes for your hiring team…"/><button type="button" className="notes-save" onClick={()=>saveApplicationNotes(app)} disabled={savingNoteId===app._id}><Save size={12}/>{savingNoteId===app._id?'Saving…':'Save note'}</button></td></tr>)}</tbody></table></div> : <div className="empty-state compact-empty"><h3>No applicants yet</h3><p>When candidates apply, they'll show up here.</p></div>}</section>}

    <section className="dashboard-panel company-editor" id="company-editor"><div className="panel-heading"><div><div className="eyebrow">COMPANY DETAILS</div><h2>Company profile</h2></div></div><form className="form-grid" onSubmit={saveCompany}><label className="field-label span-2">Company name<input required value={company.name} onChange={e=>setCompany({...company,name:e.target.value})}/></label><label className="field-label">Location<input value={company.location} onChange={e=>setCompany({...company,location:e.target.value})}/></label><label className="field-label">Website<input type="url" value={company.website} onChange={e=>setCompany({...company,website:e.target.value})}/></label><label className="field-label span-2">Description<textarea rows="3" value={company.description} onChange={e=>setCompany({...company,description:e.target.value})}/></label><div className="span-2"><button className="button button-outline" disabled={companyBusy}>Save changes</button></div></form></section>
  </main>;
}
