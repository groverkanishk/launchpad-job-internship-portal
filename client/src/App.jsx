import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import Jobs from './pages/Jobs';
import JobDetails from './pages/JobDetails';
import Login from './pages/Login';
import Register from './pages/Register';
import CandidateDashboard from './pages/CandidateDashboard';
import RecruiterDashboard from './pages/RecruiterDashboard';
import AdminDashboard from './pages/AdminDashboard';
import Profile from './pages/Profile';
import Notifications from './pages/Notifications';
import './styles.css';

function DashboardRedirect() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === 'admin') return <Navigate to="/admin" replace />;
  if (user.role === 'recruiter') return <Navigate to="/recruiter" replace />;
  return <Navigate to="/candidate" replace />;
}

function NotFound() {
  return <main className="empty-page"><span className="eyebrow">404 · PAGE NOT FOUND</span><h1>This page took a wrong turn.</h1><p>The page you're looking for doesn't exist or may have moved.</p><a className="button button-dark" href="/">Back to home</a></main>;
}

function AppRoutes() {
  return <><Navbar /><Routes>
    <Route path="/" element={<Home />} />
    <Route path="/jobs" element={<Jobs />} />
    <Route path="/jobs/:id" element={<JobDetails />} />
    <Route path="/login" element={<Login />} />
    <Route path="/register" element={<Register />} />
    <Route element={<ProtectedRoute />}>
      <Route path="/dashboard" element={<DashboardRedirect />} />
      <Route path="/profile" element={<Profile />} />
      <Route path="/notifications" element={<Notifications />} />
    </Route>
    <Route element={<ProtectedRoute roles={['candidate']} />}><Route path="/candidate" element={<CandidateDashboard />} /></Route>
    <Route element={<ProtectedRoute roles={['recruiter']} />}><Route path="/recruiter" element={<RecruiterDashboard />} /></Route>
    <Route element={<ProtectedRoute roles={['admin']} />}><Route path="/admin" element={<AdminDashboard />} /></Route>
    <Route path="*" element={<NotFound />} />
  </Routes><footer className="site-footer"><div className="footer-inner"><Link className="brand" to="/"><span className="brand-mark"><span>✳</span></span><span>launch<span className="brand-accent">pad</span></span></Link><span>Find your next chapter. © {new Date().getFullYear()} Launchpad</span><Link to="/jobs">Explore opportunities <span>↗</span></Link></div></footer></>;
}

export default function App() {
  return <BrowserRouter><AuthProvider><AppRoutes /></AuthProvider></BrowserRouter>;
}
