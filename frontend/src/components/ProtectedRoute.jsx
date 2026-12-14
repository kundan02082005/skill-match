import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Loader2 } from 'lucide-react';

export default function ProtectedRoute({ allowedRoles, children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3 text-slate-600">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
          <p className="text-sm font-medium">Loading your workspace...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    const loginPath = allowedRoles.includes('company')
      ? '/company/login'
      : allowedRoles.includes('admin')
      ? '/admin/login'
      : '/seeker/login';
    return <Navigate to={loginPath} replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    const homePath =
      user.role === 'company'
        ? '/company/dashboard'
        : user.role === 'admin'
        ? '/admin/dashboard'
        : '/seeker/dashboard';
    return <Navigate to={homePath} replace />;
  }

  return children;
}
