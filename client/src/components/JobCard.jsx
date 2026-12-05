import { ArrowUpRight, BriefcaseBusiness, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';

export function formatSalary(job) {
  if (job.salaryMin == null && job.salaryMax == null) return 'Salary not disclosed';
  const min = job.salaryMin == null ? null : Number(job.salaryMin).toLocaleString('en-IN');
  const max = job.salaryMax == null ? null : Number(job.salaryMax).toLocaleString('en-IN');
  if (min && max) return `₹${min} – ₹${max}`;
  return `₹${min || max}`;
}

export default function JobCard({ job }) {
  const company = job.company?.name || 'Company';
  const initials = company.split(' ').slice(0, 2).map(s => s[0]).join('').toUpperCase();
  return <article className="job-card">
    <div className="job-card-top"><div className="company-mark">{initials}</div><span className="job-posted">{new Date(job.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</span></div>
    <div className="job-company">{company}</div>
    <h3><Link to={`/jobs/${job._id}`}>{job.title}</Link></h3>
    <div className="job-meta"><span><MapPin size={14} />{job.location}</span><span><BriefcaseBusiness size={14} />{job.type}</span></div>
    <div className="job-tags">{job.workplace && <span className="tag">{job.workplace}</span>}{job.experienceLevel && <span className="tag">{job.experienceLevel}</span>}</div>
    <div className="job-card-bottom"><div><strong>{formatSalary(job)}</strong><small>{job.type === 'Internship' ? 'per month / stipend' : 'compensation'}</small></div><Link className="round-link" to={`/jobs/${job._id}`} aria-label={`View ${job.title}`}><ArrowUpRight size={18} /></Link></div>
  </article>;
}
