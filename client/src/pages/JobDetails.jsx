import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowUpRight, BriefcaseBusiness, CalendarDays, CheckCircle2, Clock3, FileText, Flag, MapPin } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api, { fileUrl, getErrorMessage } from '../api';
import { useAuth } from '../context/AuthContext';
import { formatSalary } from '../components/JobCard';

export default function JobDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [hasApplied, setHasApplied] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('Misleading information');
  const [reportDetails, setReportDetails] = useState('');
  const [reporting, setReporting] = useState(false);
  const [reportMessage, setReportMessage] = useState('');
  const [reportError, setReportError] = useState(false);

  useEffect(() => {
    api.get(`/jobs/${id}`).then(({ data }) => { setJob(data.job); setHasApplied(data.hasApplied); }).catch(err => setError(getErrorMessage(err))).finally(() => setLoading(false));
  }, [id]);

  const submitReport = async event => {
    event.preventDefault();
    setReporting(true); setReportMessage(''); setReportError(false); setError('');
    try {
      const { data } = await api.post(`/reports/jobs/${id}`, { reason: reportReason, details: reportDetails });
      setReportMessage(data.message || 'Your report has been sent to the admin team.');
      setReportError(false);
      setReportOpen(false); setReportDetails('');
    } catch (err) { setReportMessage(getErrorMessage(err)); setReportError(true); }
    finally { setReporting(false); }
  };

  const apply = async () => {
    if (!user) return navigate('/login', { state: { from: { pathname: `/jobs/${id}` } } });
    if (user.role !== 'candidate') return setError('Only candidate accounts can apply to jobs.');
    setApplying(true); setError(''); setSuccess('');
    try {
      await api.post(`/applications/job/${id}`, { coverLetter });
      setHasApplied(true); setSuccess('Your application has been submitted. You can track it from your dashboard.');
    } catch (err) { setError(getErrorMessage(err)); }
    finally { setApplying(false); }
  };

  if (loading) return <main className="container detail-loading">Loading opportunity…</main>;
  if (!job) return <main className="container detail-loading"><div className="notice notice-error">{error || 'This opportunity could not be found.'}</div><Link to="/jobs" className="text-link"><ArrowLeft size={16} /> Back to opportunities</Link></main>;

  return <main className="container job-detail-page">
    <Link to="/jobs" className="back-link"><ArrowLeft size={16} /> Back to opportunities</Link>
    <div className="detail-layout"><section className="detail-main"><div className="detail-heading"><div className="company-mark company-mark-large">{(job.company?.name || 'C').split(' ').slice(0,2).map(x=>x[0]).join('').toUpperCase()}</div><div><div className="eyebrow">{job.company?.name || 'COMPANY'}</div><h1>{job.title}</h1><div className="detail-meta"><span><MapPin size={15}/>{job.location}</span><span><BriefcaseBusiness size={15}/>{job.type}</span><span><Clock3 size={15}/>{job.workplace}</span></div></div></div>
      <div className="detail-tags"><span className="tag tag-accent">{job.experienceLevel}</span>{job.skills?.map(skill => <span className="tag" key={skill}>{skill}</span>)}</div>
      <div className="detail-section"><h2>About this opportunity</h2><p className="preserve-lines">{job.description}</p></div>
      {job.eligibility && <div className="detail-section"><h2>Who we're looking for</h2><p className="preserve-lines">{job.eligibility}</p></div>}
      {job.company?.description && <div className="detail-section"><h2>About {job.company.name}</h2><p>{job.company.description}</p>{job.company.website && <a className="text-link" href={job.company.website} target="_blank" rel="noreferrer">Visit company website <ArrowUpRight size={15}/></a>}</div>}
    </section>
    <aside className="detail-aside"><div className="apply-card"><div className="eyebrow">THE DETAILS</div><div className="salary-large">{formatSalary(job)}</div><p className="muted">{job.type === 'Internship' ? 'monthly stipend' : 'compensation range'}</p><div className="aside-divider"/><div className="aside-info"><span><CalendarDays size={16}/> Posted</span><strong>{new Date(job.createdAt).toLocaleDateString('en-IN', { day:'numeric', month:'long', year:'numeric' })}</strong></div>{job.deadline && <div className="aside-info"><span><Clock3 size={16}/> Apply by</span><strong>{new Date(job.deadline).toLocaleDateString('en-IN', { day:'numeric', month:'long', year:'numeric' })}</strong></div>}
      {hasApplied ? <div className="applied-state"><CheckCircle2 size={19}/> You've applied to this role.</div> : user?.role === 'recruiter' || user?.role === 'admin' ? <div className="notice">Sign in as a candidate to apply.</div> : <><label className="form-label" htmlFor="coverLetter">A note to the recruiter <span>Optional</span></label><textarea id="coverLetter" className="textarea" rows="4" maxLength="2500" value={coverLetter} onChange={e=>setCoverLetter(e.target.value)} placeholder="Tell them briefly why you're interested…"/><button className="button button-dark button-full" onClick={apply} disabled={applying}>{applying ? 'Submitting…' : 'Apply for this role'} <ArrowUpRight size={17}/></button><p className="apply-note"><FileText size={14}/> Your profile resume will be attached automatically.</p></>}
      {error && <div className="notice notice-error">{error}</div>}{success && <div className="notice notice-success">{success}</div>}
      </div>
      {user?.role === 'candidate' && <div className="job-report-panel">
        {!reportOpen && !reportMessage && <button type="button" className="text-link report-toggle" onClick={() => setReportOpen(true)}><Flag size={14}/> Report this listing</button>}
        {reportMessage && <div className={`notice ${reportError ? 'notice-error' : 'notice-success'} report-message`}>{reportMessage}</div>}
        {reportOpen && <form className="report-form" onSubmit={submitReport}>
          <div className="eyebrow">REPORT THIS LISTING</div>
          <label className="field-label">Reason for report<select value={reportReason} onChange={e => setReportReason(e.target.value)}><option>Misleading information</option><option>Expired or unavailable</option><option>Inappropriate content</option><option>Duplicate listing</option><option>Other</option></select></label>
          <label className="field-label">Additional details <span className="field-hint">Optional</span><textarea rows="3" maxLength="1000" value={reportDetails} onChange={e => setReportDetails(e.target.value)} placeholder="Share any details that may help the admin team."/></label>
          <div className="form-actions"><button className="button button-dark button-small" disabled={reporting}>{reporting ? 'Sending…' : 'Submit report'}</button><button type="button" className="button button-outline button-small" onClick={() => setReportOpen(false)}>Cancel</button></div>
        </form>}
      </div>}
      <div className="aside-tip"><strong>A quick tip</strong><p>Keep your profile and resume up to date before applying. Recruiters use them to understand your experience.</p><Link to="/profile">Review your profile <ArrowUpRight size={14}/></Link></div></aside></div>
  </main>;
}
