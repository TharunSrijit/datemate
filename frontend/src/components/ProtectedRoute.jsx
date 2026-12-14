import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="editorial-loader" role="status" aria-live="polite">
        <div className="quill-dot"></div>
        <p style={{ fontStyle: 'italic', fontFamily: 'var(--font-serif)', color: 'var(--ink-muted)' }}>
          Reviewing dispatches...
        </p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}
