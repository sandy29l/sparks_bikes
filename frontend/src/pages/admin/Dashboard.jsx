import { Link } from 'react-router-dom';
import api from '../../services/api';
import useAsync from '../../hooks/useAsync';
import usePageMeta from '../../hooks/usePageMeta';
import { ErrorState, statusBadge } from '../../components/ui';
import { formatINR, formatDate, formatTime } from '../../utils/format';

export default function Dashboard() {
  usePageMeta('Admin dashboard');
  const { data: d, loading, error, reload } = useAsync(() => api.get('/admin/stats').then((r) => r.data), []);
  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (loading) return <div className="skeleton" style={{ height: 300 }} />;
  const stats = [['Motorcycles', d.bikes, '/admin/bikes'], ['Customers', d.customers, '/admin/customers'], ['Test ride bookings', d.bookings, '/admin/bookings', `${d.pendingBookings} pending`],
    ['Enquiries', d.enquiries, '/admin/enquiries', `${d.newEnquiries} new`], ['Orders', d.orders, '/admin/orders'], ['Total sales', formatINR(d.totalSales), '/admin/orders', `${d.salesCount} confirmed orders`]];
  return (
    <div className="stack" style={{ gap: 24 }}>
      <h1>Dashboard</h1>
      <div className="stat-grid">{stats.map(([l, v, to, sub]) => <Link key={l} to={to} className="card stat"><span>{l}</span><b>{v}</b>{sub && <span>{sub}</span>}</Link>)}</div>
      <div className="two-col" style={{ gridTemplateColumns: 'minmax(0,1.6fr) minmax(0,1fr)' }}>
        <div className="card scroll-x"><div className="row between panel"><h3>Recent bookings</h3><Link to="/admin/bookings" className="btn btn-outline btn-sm">View all</Link></div>
          <table className="table"><thead><tr><th>Customer</th><th>Motorcycle</th><th>When</th><th>Status</th></tr></thead><tbody>
            {d.recentBookings.map((b) => <tr key={b._id}><td>{b.name}</td><td>{b.bike ? `${b.bike.brand} ${b.bike.model}` : 'Removed'}</td><td>{formatDate(b.date)} {formatTime(b.time)}</td><td>{statusBadge(b.status)}</td></tr>)}
            {d.recentBookings.length === 0 && <tr><td colSpan="4" className="muted">No bookings yet.</td></tr>}</tbody></table></div>
        <div className="card panel stack"><h3>Low stock</h3>
          {d.lowStock.length === 0 ? <p className="muted">Every bike has healthy stock.</p> : d.lowStock.map((b) => <div key={b._id} className="row between"><span>{b.brand} {b.model}</span><span className={`badge ${b.stock === 0 ? 'badge-bad' : 'badge-warn'}`}>{b.stock} left</span></div>)}
          <Link to="/admin/bikes" className="btn btn-outline btn-sm">Manage stock</Link></div>
      </div>
    </div>
  );
}
