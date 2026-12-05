import { useEffect, useState } from 'react';
import { BriefcaseBusiness, Building2, Flag, Search, ShieldCheck, Trash2, Users } from 'lucide-react';
import api, { getErrorMessage } from '../api';
import StatCard from '../components/StatCard';

const tabs = [
  { id: 'users', label: 'Users', icon: Users },
  { id: 'jobs', label: 'Job listings', icon: BriefcaseBusiness },
  { id: 'companies', label: 'Companies', icon: Building2 },
  { id: 'reports', label: 'Reports', icon: Flag }
];

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [reports, setReports] = useState([]);
  const [query, setQuery] = useState('');
  const [role, setRole] = useState('');
  const [tab, setTab] = useState('users');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [busyId, setBusyId] = useState(null);

  const loadOverview = async () => {
    const [overviewResponse, userResponse, jobResponse, companyResponse, reportResponse] = await Promise.all([
      api.get('/admin/overview'),
      api.get('/admin/users?limit=50'),
      api.get('/admin/jobs?limit=50'),
      api.get('/admin/companies?limit=50'),
      api.get('/admin/reports?limit=50')
    ]);
    setStats(overviewResponse.data.stats);
    setUsers(userResponse.data.users);
    setJobs(jobResponse.data.jobs);
    setCompanies(companyResponse.data.companies);
    setReports(reportResponse.data.reports);
  };

  useEffect(() => {
    loadOverview().catch(err => setError(getErrorMessage(err))).finally(() => setLoading(false));
  }, []);

  const toggleUser = async user => {
    const action = user.isActive ? 'disable' : 'enable';
    if (!window.confirm(`Are you sure you want to ${action} ${user.name}'s account?`)) return;
    setBusyId(user._id); setError(''); setSuccess('');
    try {
      await api.patch(`/admin/users/${user._id}/toggle`);
      await loadOverview();
      setSuccess(`Account ${action}d.`);
    } catch (err) { setError(getErrorMessage(err)); }
    finally { setBusyId(null); }
  };

  const toggleCompany = async company => {
    const action = company.isActive ? 'disable' : 'enable';
    const message = company.isActive
      ? `Disable ${company.name}? Its open job listings will be closed.`
      : `Re-enable ${company.name}? Its previously closed job listings will stay closed.`;
    if (!window.confirm(message)) return;
    setBusyId(company._id); setError(''); setSuccess('');
    try {
      const { data } = await api.patch(`/admin/companies/${company._id}/toggle`);
      await loadOverview();
      setSuccess(data.message || `Company ${action}d.`);
    } catch (err) { setError(getErrorMessage(err)); }
    finally { setBusyId(null); }
  };

  const toggleJobStatus = async job => {
    const nextStatus = job.status === 'Open' ? 'Closed' : 'Open';
    if (!window.confirm(`${nextStatus === 'Closed' ? 'Close' : 'Reopen'} “${job.title}”?`)) return;
    setBusyId(job._id); setError(''); setSuccess('');
    try {
      await api.put(`/jobs/${job._id}`, { status: nextStatus });
      await loadOverview();
      setSuccess(`Job listing ${nextStatus.toLowerCase()}.`);
    } catch (err) { setError(getErrorMessage(err)); }
    finally { setBusyId(null); }
  };

  const deleteJob = async job => {
    if (!window.confirm(`Permanently delete “${job.title}” and its applications?`)) return;
    setBusyId(job._id); setError(''); setSuccess('');
    try {
      await api.delete(`/jobs/${job._id}`);
      await loadOverview();
      setSuccess('Job listing and its applications deleted.');
    } catch (err) { setError(getErrorMessage(err)); }
    finally { setBusyId(null); }
  };

  const reviewReport = async (report, status, closeJob = false) => {
    const action = closeJob ? 'mark this report reviewed and close the job listing' : status.toLowerCase() + ' this report';
    if (!window.confirm(`Are you sure you want to ${action}?`)) return;
    setBusyId(report._id); setError(''); setSuccess('');
    try {
      const { data } = await api.patch(`/admin/reports/${report._id}/review`, { status, closeJob });
      await loadOverview();
      setSuccess(data.message || 'Report review saved.');
    } catch (err) { setError(getErrorMessage(err)); }
    finally { setBusyId(null); }
  };

  const normalizedQuery = query.trim().toLowerCase();
  const filteredUsers = users.filter(user => (!role || user.role === role) && (!normalizedQuery || `${user.name} ${user.email}`.toLowerCase().includes(normalizedQuery)));
  const filteredJobs = jobs.filter(job => !normalizedQuery || `${job.title} ${job.company?.name || ''} ${job.location}`.toLowerCase().includes(normalizedQuery));
  const filteredCompanies = companies.filter(company => !normalizedQuery || `${company.name} ${company.location || ''} ${company.owner?.name || ''} ${company.owner?.email || ''}`.toLowerCase().includes(normalizedQuery));
  const filteredReports = reports.filter(report => !normalizedQuery || `${report.job?.title || ''} ${report.job?.company?.name || ''} ${report.reporter?.name || ''} ${report.reporter?.email || ''} ${report.reason} ${report.details || ''}`.toLowerCase().includes(normalizedQuery));
  const currentPlaceholder = {
    users: 'Search name or email',
    jobs: 'Search job, company or location',
    companies: 'Search company or recruiter',
    reports: 'Search job, reporter or report details'
  }[tab];

  return <main className="dashboard-page container">
    <div className="dashboard-heading">
      <div><div className="eyebrow">PLATFORM OVERVIEW</div><h1>Good day, Admin. <span>Here's the big picture.</span></h1><p>Keep an eye on the community, accounts and opportunities across Launchpad.</p></div>
      <span className="admin-mark"><ShieldCheck size={21}/> ADMIN</span>
    </div>
    {error && <div className="notice notice-error dismissible">{error}<button onClick={() => setError('')}>×</button></div>}
    {success && <div className="notice notice-success dismissible">{success}<button onClick={() => setSuccess('')}>×</button></div>}

    {loading ? <div className="loading-line">Loading admin overview…</div> : <>
      <div className="stats-grid stats-grid-admin">
        <StatCard label="Registered users" value={stats?.users ?? 0} note="All platform accounts" icon={Users}/>
        <StatCard label="Candidates" value={stats?.candidates ?? 0} note="People looking for work" icon={Users}/>
        <StatCard label="Recruiters" value={stats?.recruiters ?? 0} note="Employers on the platform" icon={Building2}/>
        <StatCard label="Open jobs" value={`${stats?.openJobs ?? 0} / ${stats?.jobs ?? 0}`} note="Currently accepting applications" icon={BriefcaseBusiness}/>
      </div>
      <div className="admin-secondary-stat"><span>Total applications received</span><strong>{stats?.applications ?? 0}</strong></div>
      <div className="admin-extra-stats"><span><Building2 size={14}/> <strong>{stats?.companies ?? companies.length}</strong> companies</span><span><Flag size={14}/> <strong>{stats?.pendingReports ?? reports.filter(report => report.status === 'Pending').length}</strong> pending reports</span></div>

      <section className="dashboard-panel">
        <div className="panel-heading admin-panel-heading">
          <div><div className="eyebrow">KEEP THINGS RUNNING SMOOTHLY</div><h2>Platform management</h2></div>
          <div className="admin-tabs">{tabs.map(item => {
            const Icon = item.icon;
            const count = { users: users.length, jobs: jobs.length, companies: companies.length, reports: reports.filter(report => report.status === 'Pending').length }[item.id];
            return <button key={item.id} className={tab === item.id ? 'active' : ''} onClick={() => { setTab(item.id); setQuery(''); }}><Icon size={12}/>{item.label} <span>{count}</span></button>;
          })}</div>
        </div>

        <div className="admin-tools">
          <div className="admin-search"><Search size={16}/><input value={query} onChange={event => setQuery(event.target.value)} placeholder={currentPlaceholder}/></div>
          {tab === 'users' && <select value={role} onChange={event => setRole(event.target.value)}><option value="">All roles</option><option value="candidate">Candidates</option><option value="recruiter">Recruiters</option><option value="admin">Admins</option></select>}
        </div>

        {tab === 'users' && <div className="table-wrap"><table className="data-table"><thead><tr><th>ACCOUNT</th><th>ROLE</th><th>JOINED</th><th>STATUS</th><th>ACTION</th></tr></thead><tbody>
          {filteredUsers.map(user => <tr key={user._id}><td><strong>{user.name}</strong><small>{user.email}</small></td><td><span className="role-pill">{user.role}</span></td><td>{new Date(user.createdAt).toLocaleDateString('en-IN')}</td><td><span className={`status-pill ${user.isActive ? 'status-shortlisted' : 'status-rejected'}`}>{user.isActive ? 'Active' : 'Disabled'}</span></td><td>{user.role !== 'admin' && <button className="table-action" disabled={busyId === user._id} onClick={() => toggleUser(user)}>{busyId === user._id ? 'Saving…' : user.isActive ? 'Disable account' : 'Enable account'}</button>}</td></tr>)}
        </tbody></table>{filteredUsers.length === 0 && <div className="table-empty">No accounts match this search.</div>}</div>}

        {tab === 'jobs' && <div className="table-wrap"><table className="data-table"><thead><tr><th>OPPORTUNITY</th><th>COMPANY</th><th>LOCATION</th><th>TYPE</th><th>STATUS</th><th>ACTIONS</th></tr></thead><tbody>
          {filteredJobs.map(job => <tr key={job._id}><td><strong>{job.title}</strong><small>Posted {new Date(job.createdAt).toLocaleDateString('en-IN')}</small></td><td>{job.company?.name || '—'}</td><td>{job.location}</td><td>{job.type}</td><td><span className={`status-pill ${job.status === 'Open' ? 'status-shortlisted' : 'status-rejected'}`}>{job.status}</span></td><td><div className="admin-inline-actions"><button className="table-action" disabled={busyId === job._id} onClick={() => toggleJobStatus(job)}>{job.status === 'Open' ? 'Close' : 'Reopen'}</button><button className="table-action danger-table-action" disabled={busyId === job._id} onClick={() => deleteJob(job)}><Trash2 size={12}/> Delete</button></div></td></tr>)}
        </tbody></table>{filteredJobs.length === 0 && <div className="table-empty">No listings match this search.</div>}</div>}

        {tab === 'companies' && <div className="table-wrap"><table className="data-table"><thead><tr><th>COMPANY</th><th>RECRUITER / OWNER</th><th>LOCATION</th><th>JOBS</th><th>STATUS</th><th>ACTION</th></tr></thead><tbody>
          {filteredCompanies.map(company => <tr key={company._id}><td><strong>{company.name}</strong><small>{company.website || 'No website added'}</small></td><td><strong>{company.owner?.name || 'Recruiter'}</strong><small>{company.owner?.email || '—'}</small></td><td>{company.location || '—'}</td><td>{company.jobCount ?? 0}</td><td><span className={`status-pill ${company.isActive ? 'status-shortlisted' : 'status-rejected'}`}>{company.isActive ? 'Active' : 'Disabled'}</span></td><td><button className="table-action" disabled={busyId === company._id} onClick={() => toggleCompany(company)}>{busyId === company._id ? 'Saving…' : company.isActive ? 'Disable company' : 'Enable company'}</button></td></tr>)}
        </tbody></table>{filteredCompanies.length === 0 && <div className="table-empty">No companies match this search.</div>}</div>}

        {tab === 'reports' && <div className="table-wrap"><table className="data-table"><thead><tr><th>REPORTED LISTING</th><th>REPORTED BY</th><th>REASON / DETAILS</th><th>DATE</th><th>STATUS</th><th>REVIEW ACTIONS</th></tr></thead><tbody>
          {filteredReports.map(report => <tr key={report._id}><td><strong>{report.job?.title || 'Listing deleted'}</strong><small>{report.job?.company?.name || 'Company unavailable'} · {report.job?.status || 'Unavailable'}</small></td><td><strong>{report.reporter?.name || 'Candidate'}</strong><small>{report.reporter?.email || '—'}</small></td><td><strong>{report.reason}</strong><small className="report-details-text">{report.details || 'No additional details supplied.'}</small></td><td>{new Date(report.createdAt).toLocaleDateString('en-IN')}</td><td><span className={`status-pill ${report.status === 'Pending' ? 'status-applied' : report.status === 'Reviewed' ? 'status-shortlisted' : 'status-rejected'}`}>{report.status}</span></td><td><div className="admin-report-actions">
            {report.status === 'Pending' ? <>
              <button className="table-action" disabled={busyId === report._id} onClick={() => reviewReport(report, 'Reviewed', false)}>Mark reviewed</button>
              {report.job?.status === 'Open' && <button className="table-action danger-table-action" disabled={busyId === report._id} onClick={() => reviewReport(report, 'Reviewed', true)}>Review & close job</button>}
              <button className="table-action muted-table-action" disabled={busyId === report._id} onClick={() => reviewReport(report, 'Dismissed', false)}>Dismiss</button>
            </> : <span className="muted-action-label">{report.reviewedBy?.name ? `By ${report.reviewedBy.name}` : 'Reviewed'}</span>}
          </div></td></tr>)}
        </tbody></table>{filteredReports.length === 0 && <div className="table-empty">No job reports found. Reports submitted by candidates will appear here.</div>}</div>}
      </section>
    </>}
  </main>;
}
