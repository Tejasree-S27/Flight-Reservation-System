import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * Guards a route by login state and optional required role.
 * role: 'A' = admin, 'C' = customer
 */
export default function PrivateRoute({ children, role }) {
  const { isLoggedIn, user } = useAuth();
  const location = useLocation();

  if (!isLoggedIn) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (role && user?.userType !== role) {
    // Redirect to correct dashboard
    return <Navigate to={user?.userType === 'A' ? '/admin' : '/customer'} replace />;
  }

  return children;
}
