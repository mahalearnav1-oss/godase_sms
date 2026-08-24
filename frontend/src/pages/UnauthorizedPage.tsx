import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

export const UnauthorizedPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleReturnToRoleArea = () => {
    switch (user?.role) {
      case 'admin':
        navigate('/admin');
        break;
      case 'teacher':
        navigate('/teacher');
        break;
      case 'student':
        navigate('/student');
        break;
      default:
        navigate('/login');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F5F7FA] p-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-8 sm:p-12 shadow-sm max-w-md w-full text-center space-y-6">
        <div className="inline-flex p-3 rounded-2xl bg-rose-50 text-rose-600 border border-rose-100 shadow-sm">
          <ShieldAlert className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            403 - Access Forbidden
          </h1>
          <p className="text-xs text-slate-500">
            You do not have permission to access this area with your current role (
            <span className="font-semibold text-slate-700 capitalize">{user?.role || 'Guest'}</span>).
          </p>
        </div>

        <button
          onClick={handleReturnToRoleArea}
          className="btn-primary w-full justify-center text-xs py-2.5"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to Your Portal</span>
        </button>
      </div>
    </div>
  );
};

export default UnauthorizedPage;
