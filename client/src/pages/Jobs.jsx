import { useEffect, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import api, { getErrorMessage } from '../api';
import JobCard from '../components/JobCard';

export default function Jobs() {
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState(params.get('q') || '');
  const [location, setLocation] = useState(params.get('location') || '');
  const [skill, setSkill] = useState(params.get('skill') || '');
  const [type, setType] = useState(params.get('type') || '');
  const [experienceLevel, setExperienceLevel] = useState(params.get('experienceLevel') || '');
  const [workplace, setWorkplace] = useState(params.get('workplace') || '');
  const [jobs, setJobs] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadJobs = async (page = 1, filters = { query, location, skill, type, experienceLevel, workplace }) => {
    setLoading(true); setError('');
    const next = new URLSearchParams();
    if (filters.query.trim()) next.set('q', filters.query.trim());
    if (filters.location.trim()) next.set('location', filters.location.trim());
    if (filters.skill.trim()) next.set('skill', filters.skill.trim());
    if (filters.type) next.set('type', filters.type);
    if (filters.experienceLevel) next.set('experienceLevel', filters.experienceLevel);
    if (filters.workplace) next.set('workplace', filters.workplace);
    next.set('page', String(page)); next.set('limit', '9');
    setParams(next, { replace: true });
    try {
      const { data } = await api.get(`/jobs?${next.toString()}`);
      setJobs(data.jobs); setPagination(data.pagination);
    } catch (err) { setError(getErrorMessage(err)); }
    finally { setLoading(false); }
  };

  useEffect(() => { loadJobs(1); }, []);
  const clearFilters = () => {
    setQuery(''); setLocation(''); setSkill(''); setType(''); setExperienceLevel(''); setWorkplace('');
    loadJobs(1, { query: '', location: '', skill: '', type: '', experienceLevel: '', workplace: '' });
  };

  return <main className="page-shell"><section className="page-hero"><div className="container"><div className="eyebrow">THE NEXT STEP LOOKS GOOD ON YOU</div><h1>Find your kind<br />of <span>opportunity.</span></h1><p>Explore internships and jobs from teams looking for fresh perspectives.</p><div className="search-summary">{pagination.total} open opportunities <span>·</span> Find the one that fits.</div></div></section>
    <section className="container results-section"><div className="filter-panel"><div className="filter-panel-title"><span><SlidersHorizontal size={17} /> Filter opportunities</span><button className="plain-button" onClick={clearFilters}>Clear all <X size={14} /></button></div><form className="filter-form" onSubmit={e => { e.preventDefault(); loadJobs(1); }}>
        <label className="filter-search"><span>KEYWORD</span><div><Search size={16} /><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Role, skill or company" /></div></label>
        <label><span>LOCATION</span><input value={location} onChange={e => setLocation(e.target.value)} placeholder="e.g. Gurugram, Remote" /></label>
        <label><span>SKILL</span><input value={skill} onChange={e => setSkill(e.target.value)} placeholder="e.g. React, Python" /></label>
        <label><span>JOB TYPE</span><select value={type} onChange={e => setType(e.target.value)}><option value="">All types</option><option>Internship</option><option>Full-time</option><option>Part-time</option><option>Contract</option></select></label>
        <label><span>EXPERIENCE</span><select value={experienceLevel} onChange={e => setExperienceLevel(e.target.value)}><option value="">Any experience</option><option>Fresher</option><option>Entry-level</option><option>1-3 years</option><option>3+ years</option></select></label>
        <label><span>WORKPLACE</span><select value={workplace} onChange={e => setWorkplace(e.target.value)}><option value="">Any workplace</option><option>Remote</option><option>Hybrid</option><option>On-site</option></select></label>
        <button className="button button-dark filter-submit" type="submit">Apply filters</button>
      </form></div>
      <div className="results-top"><div><div className="eyebrow">YOUR SEARCH</div><h2>{pagination.total} opportunities <span>to explore</span></h2></div><span className="results-page">Showing page {pagination.page} of {Math.max(1, pagination.pages)}</span></div>
      {loading ? <div className="job-grid">{[1,2,3].map(i => <div className="skeleton-card" key={i} />)}</div> : error ? <div className="notice notice-error">{error}</div> : jobs.length ? <div className="job-grid">{jobs.map(job => <JobCard key={job._id} job={job} />)}</div> : <div className="empty-state"><div className="empty-state-icon"><Search size={24} /></div><h3>No matches just yet</h3><p>Try a different keyword or clear a filter to see more opportunities.</p><button className="button button-dark" onClick={clearFilters}>Clear filters</button></div>}
      {pagination.pages > 1 && <div className="pagination"><button disabled={pagination.page <= 1} onClick={() => loadJobs(pagination.page - 1)}>Previous</button><span>Page {pagination.page} / {pagination.pages}</span><button disabled={pagination.page >= pagination.pages} onClick={() => loadJobs(pagination.page + 1)}>Next</button></div>}
    </section></main>;
}
