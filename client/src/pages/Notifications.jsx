import { useEffect, useState } from 'react';
import { Bell, CheckCheck, Clock3 } from 'lucide-react';
import api, { getErrorMessage } from '../api';

export default function Notifications() {
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const load = () => api.get('/notifications').then(({ data }) => setItems(data.notifications)).catch(err => setError(getErrorMessage(err))).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);
  const markRead = async id => { try { await api.patch(`/notifications/${id}/read`); setItems(prev=>prev.map(n=>n._id===id?{...n,read:true}:n)); } catch(err) { setError(getErrorMessage(err)); } };
  const markAll = async () => { try { await api.patch('/notifications/read-all'); setItems(prev=>prev.map(n=>({...n,read:true}))); } catch(err) { setError(getErrorMessage(err)); } };

  return <main className="dashboard-page container"><div className="dashboard-heading"><div><div className="eyebrow">A LITTLE UPDATE</div><h1>Your <span>notifications.</span></h1><p>Important updates about your account and activity, all in one place.</p></div>{items.some(n=>!n.read) && <button className="button button-outline" onClick={markAll}><CheckCheck size={16}/> Mark all as read</button>}</div>
    {error && <div className="notice notice-error">{error}</div>}
    <section className="dashboard-panel notifications-panel">{loading ? <div className="loading-line">Loading notifications…</div> : items.length ? <div className="notification-list">{items.map(item=><article key={item._id} className={`notification-item ${item.read?'read':''}`}><span className="notification-icon"><Bell size={18}/></span><div className="notification-copy"><strong>{item.title}</strong><p>{item.message}</p><small><Clock3 size={13}/>{new Date(item.createdAt).toLocaleString('en-IN')}</small></div>{!item.read && <button className="mark-read" onClick={()=>markRead(item._id)}>Mark read</button>}</article>)}</div> : <div className="empty-state compact-empty"><div className="empty-state-icon"><Bell size={23}/></div><h3>You're all caught up</h3><p>When there's an update, you'll find it here.</p></div>}</section>
  </main>;
}
