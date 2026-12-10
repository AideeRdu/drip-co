import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Sends logged-out visitors to /login (then back here after they sign in).
// The server enforces the same rules; this just keeps the UI tidy.
export default function ProtectedRoute({ children, adminOnly = false }) {
  const { user, checking, isAdmin } = useAuth();
  const location = useLocation();

  if (checking) return <p className="container muted" role="status">Checking your session…</p>;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (adminOnly && !isAdmin) {
    return (
      <section className="container narrow center">
        <h1>Staff only</h1>
        <p>You need an admin account to manage the menu.</p>
      </section>
    );
  }
  return children;
}
