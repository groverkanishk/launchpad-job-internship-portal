import { useEffect, useState } from 'react';
import { ArrowUpRight, BriefcaseBusiness, CheckCircle2, Clock3, FileText, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import api, { getErrorMessage } from '../api';
import { useAuth } from '../context/AuthContext';
import StatCard from '../components/StatCard';

const statusClass = status => `status-pill status-${status.toLowerCase()}`;

export default function CandidateDashboard() {
  const { user } = useAuth();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => { api.get('/applications/mine').then(({ data }) => setApplications(data.applications)).catch(err => setError(getErrorMessage(err))).finally(() => setLoading(false)); }, []);
  const shortlisted = applications.filter(a => ['Shortlisted','Interview'].includes(a.status)).length;
  const pending = applications.filter(a => a.status === 'Applied').length;

  return <main className="dashboard-page container"><div className="dashboard-heading"><div><div className="eyebrow">YOUR SPACE</div><h1>Hey, {user?.name?.split(' ')[0]}. <span>Here's your progress.</span></h1><p>Keep your momentum going. Your next opportunity could be around the corner.</p></div><Link className="button button-dark" to="/jobs">Explore jobs <ArrowUpRight size={17}/></Link></div>
    {!user?.resumeUrl && <div className="profile-nudge"><div className="nudge-icon"><FileText size={20}/></div><div><strong>Your profile needs one more thing.</strong><p>Upload your PDF resume before applying to opportunities.</p></div><Link to="/profile">Complete profile <ArrowUpRight size={15}/></Link></div>}
    <div className="stats-grid"><StatCard label="Total applications" value={applications.length} note="Roles you've applied to" icon={BriefcaseBusiness}/><StatCard label="In progress" value={pending} note="Waiting for an update" icon={Clock3}/><StatCard label="Moving forward" value={shortlisted} note="Shortlisted or interview" icon={CheckCircle2}/></div>
    <section className="dashboard-panel"><div className="panel-heading"><div><div className="eyebrow">KEEP AN EYE ON IT</div><h2>Your applications</h2></div><Link to="/jobs" className="text-link">Find more roles <ArrowUpRight size={16}/></Link></div>
      {loading ? <div className="loading-line">Loading your applications…</div> : error ? <div className="notice notice-error">{error}</div> : applications.length ? <div className="table-wrap"><table className="data-table"><thead><tr><th>POSITION</th><th>COMPANY</th><th>APPLIED ON</th><th>STATUS</th><th></th></tr></thead><tbody>{applications.map(app => <tr key={app._id}><td><strong>{app.job?.title || 'Position unavailable'}</strong><small>{app.job?.location || ''}</small></td><td>{app.job?.company?.name || '—'}</td><td>{new Date(app.createdAt).toLocaleDateString('en-IN')}</td><td><span className={statusClass(app.status)}>{app.status}</span></td><td>{app.job?._id && <Link className="table-link" to={`/jobs/${app.job._id}`}>View role <ArrowUpRight size={14}/></Link>}</td></tr>)}</tbody></table></div> : <div className="empty-state compact-empty"><div className="empty-state-icon"><Search size={23}/></div><h3>Your next step is waiting</h3><p>You haven't applied to any opportunities yet. Browse roles that match your interests.</p><Link className="button button-dark" to="/jobs">Explore opportunities <ArrowUpRight size={16}/></Link></div>}
    </section>
  </main>;
}
