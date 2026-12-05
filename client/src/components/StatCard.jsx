export default function StatCard({ label, value, note, icon: Icon }) {
  return <div className="stat-card"><div className="stat-card-top"><span>{label}</span>{Icon && <span className="stat-icon"><Icon size={17} /></span>}</div><strong>{value}</strong>{note && <small>{note}</small>}</div>;
}
