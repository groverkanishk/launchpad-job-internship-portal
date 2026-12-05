import { ArrowRight, ArrowUpRight, CheckCircle2, Compass, Search, Sparkles, Users, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import api, { getErrorMessage } from '../api';
import JobCard from '../components/JobCard';

export default function Home() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');

  useEffect(() => {
    api.get('/jobs?limit=3').then(({ data }) => setJobs(data.jobs)).catch(err => setError(getErrorMessage(err))).finally(() => setLoading(false));
  }, []);

  const search = (e) => {
    e.preventDefault();
    window.location.href = `/jobs?q=${encodeURIComponent(query)}`;
  };

  return <main>
    <section className="hero-section">
      <div className="hero-grid" />
      <div className="hero-content container">
        <div className="hero-copy">
          <div className="eyebrow eyebrow-pill"><span className="eyebrow-dot" /> YOUR NEXT CHAPTER STARTS HERE</div>
          <h1>Find work that<br /><span>moves you forward.</span></h1>
          <p className="hero-description">A better place to discover internships and early-career opportunities. Meet teams that see your potential.</p>
          <form className="hero-search" onSubmit={search}>
            <Search size={19} /><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Job title, skill or company" aria-label="Search jobs" /><button className="button button-dark" type="submit">Find jobs <ArrowUpRight size={17} /></button>
          </form>
          <div className="hero-footnote"><span><CheckCircle2 size={15} /> Curated opportunities</span><span><CheckCircle2 size={15} /> Built for your next step</span></div>
        </div>
        <div className="hero-art" aria-label="Illustration of a job search dashboard">
          <div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" />
          <div className="floating-card floating-card-top"><span className="mini-icon mint"><Sparkles size={17} /></span><div><strong>Good things ahead</strong><small>Your next role is out there.</small></div></div>
          <div className="hero-window">
            <div className="window-top"><div className="window-dots"><i /><i /><i /></div><span>opportunities / for-you</span><span className="window-menu">•••</span></div>
            <div className="window-body"><div className="window-greeting">Good morning, Alex <span>✳</span></div><div className="window-sub">Here are a few places to grow.</div>
              <div className="window-feature"><div className="window-company-logo">N</div><div className="window-job"><strong>Product Design Intern</strong><small>Northstar Studio · Hybrid</small></div><span className="window-arrow"><ArrowUpRight size={16} /></span></div>
              <div className="window-feature"><div className="window-company-logo purple">A</div><div className="window-job"><strong>Junior Data Analyst</strong><small>Arc Labs · Remote</small></div><span className="window-arrow"><ArrowUpRight size={16} /></span></div>
              <div className="window-feature"><div className="window-company-logo orange">M</div><div className="window-job"><strong>Frontend Developer</strong><small>Marigold Tech · On-site</small></div><span className="window-arrow"><ArrowUpRight size={16} /></span></div>
              <div className="window-progress"><div><span>Profile strength</span><b>80%</b></div><i><span /></i></div>
            </div>
          </div>
          <div className="floating-card floating-card-bottom"><span className="avatar-stack"><i>J</i><i>M</i><i>A</i></span><div><strong>People-first hiring</strong><small>Real teams. Real opportunities.</small></div></div>
        </div>
      </div>
      <div className="hero-bottom container"><span>MADE FOR THE FIRST STEPS AND THE BIG LEAPS</span><div className="hero-stats"><div><strong>One place</strong><small>to explore</small></div><div><strong>Clear steps</strong><small>to get there</small></div><div><strong>Your pace</strong><small>your future</small></div></div></div>
    </section>

    <section className="section container how-section">
      <div className="section-heading"><div><div className="eyebrow">A LITTLE LESS SEARCHING, A LOT MORE DOING</div><h2>Your next move,<br />made <span>simpler.</span></h2></div><p>Whether you're taking your first step or finding a better fit, Launchpad helps you make the next move with confidence.</p></div>
      <div className="steps-grid"><div className="step-card"><div className="step-number">01</div><div className="step-icon"><Compass size={22} /></div><h3>Explore possibilities</h3><p>Discover roles by skills, location and the kind of work you want to do.</p><Link to="/jobs">Browse opportunities <ArrowRight size={16} /></Link></div><div className="step-card step-featured"><div className="step-number">02</div><div className="step-icon"><Users size={22} /></div><h3>Show what you bring</h3><p>Build a profile that highlights your education, skills and experience.</p><Link to="/register">Create your profile <ArrowRight size={16} /></Link></div><div className="step-card"><div className="step-number">03</div><div className="step-icon"><Zap size={22} /></div><h3>Make your move</h3><p>Apply in a few steps and follow every update from your dashboard.</p><Link to="/register">Get started <ArrowRight size={16} /></Link></div></div>
    </section>

    <section className="section featured-section"><div className="container"><div className="section-heading compact-heading"><div><div className="eyebrow">FRESH ON THE BOARD</div><h2>Opportunities worth<br /><span>a closer look.</span></h2></div><Link className="text-link" to="/jobs">See all opportunities <ArrowUpRight size={17} /></Link></div>
      {error ? <div className="notice notice-error">{error}. Check that the API server is running.</div> : loading ? <div className="loading-line">Loading opportunities…</div> : jobs.length ? <div className="job-grid home-job-grid">{jobs.map(job => <JobCard key={job._id} job={job} />)}</div> : <div className="empty-state compact-empty"><h3>No opportunities have been posted yet</h3><p>Check back soon for new jobs and internships.</p></div>}
    </div></section>

    <section className="cta-section container"><div className="cta-panel"><div className="cta-spark">✳</div><div><div className="eyebrow">GOOD WORK STARTS WITH A FIRST STEP</div><h2>Ready to see what's<br />possible?</h2><p>Build your profile and find opportunities that fit the direction you want to go.</p><Link className="button button-light" to="/register">Find your next step <ArrowUpRight size={17} /></Link></div><div className="cta-decoration"><span>✳</span><span>✳</span><span>✳</span></div></div></section>
  </main>;
}
