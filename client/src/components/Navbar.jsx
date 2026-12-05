import { useEffect, useState } from 'react';
import { Bell, BriefcaseBusiness, ChevronDown, LogOut, Menu, UserRound, X } from 'lucide-react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    if (!user) { setUnread(0); return; }
    api.get('/notifications').then(({ data }) => setUnread(data.unreadCount)).catch(() => {});
  }, [user]);

  const dashboardPath = user?.role === 'admin' ? '/admin' : user?.role === 'recruiter' ? '/recruiter' : '/candidate';
  const signOut = () => { logout(); setMenuOpen(false); navigate('/'); };
  const links = user?.role === 'recruiter'
    ? [{ to: '/recruiter', label: 'Recruiter dashboard' }, { to: '/jobs', label: 'Browse jobs' }]
    : user?.role === 'admin'
      ? [{ to: '/admin', label: 'Admin dashboard' }]
      : [{ to: '/jobs', label: 'Explore opportunities' }, ...(user ? [{ to: '/candidate', label: 'My applications' }] : [])];

  return <header className="site-header">
    <div className="nav-wrap">
      <Link className="brand" to="/"><span className="brand-mark"><BriefcaseBusiness size={19} /></span><span>launch<span className="brand-accent">pad</span></span></Link>
      <nav className={`nav-links ${menuOpen ? 'open' : ''}`}>
        {links.map(link => <NavLink key={link.to} to={link.to} onClick={() => setMenuOpen(false)}>{link.label}</NavLink>)}
      </nav>
      <div className="nav-actions">
        {user ? <>
          <Link className="icon-button notification-link" to="/notifications" aria-label="Notifications"><Bell size={18} />{unread > 0 && <span className="notification-dot" />}</Link>
          <div className="user-menu-wrap">
            <button className="user-menu" onClick={() => setMenuOpen(v => !v)}><span className="avatar">{user.name?.slice(0, 1).toUpperCase()}</span><span className="user-menu-name">{user.name?.split(' ')[0]}</span><ChevronDown size={15} /></button>
            {menuOpen && <div className="dropdown-menu"><Link to={dashboardPath} onClick={() => setMenuOpen(false)}>Dashboard</Link><Link to="/profile" onClick={() => setMenuOpen(false)}>Profile settings</Link><button onClick={signOut}><LogOut size={15} /> Sign out</button></div>}
          </div>
        </> : <><Link className="nav-login" to="/login">Log in</Link><Link className="button button-dark button-small" to="/register">Get started</Link></>}
      </div>
      <button className="mobile-menu" onClick={() => setMenuOpen(v => !v)} aria-label="Toggle navigation">{menuOpen ? <X /> : <Menu />}</button>
    </div>
  </header>;
}
