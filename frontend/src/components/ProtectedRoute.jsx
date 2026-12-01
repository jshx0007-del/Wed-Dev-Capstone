import { Navigate, useLocation } from 'react-router-dom';
import { Spinner } from './ui.jsx';
import { useAuth } from '../context/AuthContext.jsx';

// <ProtectedRoute>            -> any logged-in user
// <ProtectedRoute adminOnly>  -> admin only
export default function ProtectedRoute({ children, adminOnly = false }) {
  const { user, loading, isAdmin } = useAuth();
  const location = useLocation();

  if (loading) return <Spinner />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (adminOnly && !isAdmin) return <Navigate to="/" replace />;
  return children;
}
