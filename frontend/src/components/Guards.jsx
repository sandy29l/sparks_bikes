import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Splash = () => <div className="container section"><div className="skeleton" style={{ height: 240 }} /></div>;

export function RequireAuth({ children }) {
  const { user, loading } = useAuth();
  const loc = useLocation();
  if (loading) return <Splash />;
  return user ? children : <Navigate to="/login" replace state={{ from: loc.pathname + loc.search }} />;
}

export function RequireAdmin({ children }) {
  const { admin, loading } = useAuth();
  if (loading) return <Splash />;
  return admin ? children : <Navigate to="/admin/login" replace />;
}
