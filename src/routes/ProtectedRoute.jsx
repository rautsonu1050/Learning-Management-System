import { Navigate, Outlet, useLocation } from 'react-router-dom';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import useAuth from '@/hooks/useAuth';
import { USER_ROLES } from '@/utils/constants';

export function getRoleHomePath(role) {
  return role === USER_ROLES.INSTRUCTOR ? '/instructor/dashboard' : '/student/dashboard';
}

export default function ProtectedRoute({ allowedRoles = [], children }) {
  const { user, isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <LoadingSpinner
        fullScreen
        size="lg"
        showLabel
        label="Verifying your EduLearn session..."
      />
    );
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    return <Navigate to={getRoleHomePath(user.role)} replace />;
  }

  return children || <Outlet />;
}