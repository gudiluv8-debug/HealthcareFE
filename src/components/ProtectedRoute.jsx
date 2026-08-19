import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();

  // 1. If the auth context is still actively initializing or evaluating, show a clean loading block
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // 2. If no user object is populated in state memory, redirect strictly to the auth gate
  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  // 3. If a user is active but their profile role fails to match the clearance targets, push to home
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  // 4. Verification complete: render private viewport component
  return children;
};

export default ProtectedRoute;
