import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Spinner from '../ui/Spinner';

export default function ProtectedRoute() {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return <div className="flex justify-center items-center h-screen"><Spinner size="lg" /></div>;
  return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />;
}
