import { Navigate } from 'react-router-dom';
import { authAPI } from '../_api';

export default function ProtectedRoute({ children, requiredRole }) {
  const isAuthenticated = authAPI.isAuthenticated();
  const user = authAPI.getCurrentUser();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (requiredRole && user?.role !== requiredRole) {
    return <Navigate to="/" replace />;
  }

  return children;
}