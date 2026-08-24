import React from 'react';
import { useNavigate } from 'react-router-dom';
import { GraduationCap, LogOut, User as UserIcon } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getRoleBadgeStyle = () => {
    switch (user?.role) {
      case 'admin':
        return 'bg-slate-100 text-slate-800 border-slate-300';
      case 'teacher':
        return 'bg-teal-50 text-teal-800 border-teal-200/80';
      case 'student':
        return 'bg-emerald-50 text-emerald-800 border-emerald-200/80';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <header className="border-b border-slate-200 bg-white sticky top-0 z-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#0B1324] flex items-center justify-center text-teal-400 shadow-sm border border-[#111C32]">
            <GraduationCap className="w-6 h-6" />
          </div>
          <div>
            <span className="font-bold text-slate-900 text-base tracking-tight block">
              Student Management System
            </span>
            <span className="text-xs text-slate-500 font-normal">
              Role: <strong className="capitalize text-slate-700">{user?.role}</strong>
            </span>
          </div>
        </div>

        {user && (
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs">
              <UserIcon className="w-3.5 h-3.5 text-slate-500" />
              <span className="font-medium text-slate-700 font-mono">{user.email}</span>
              <span
                className={`px-2 py-0.5 rounded-md font-semibold capitalize border text-[10px] ${getRoleBadgeStyle()}`}
              >
                {user.role}
              </span>
            </div>

            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg transition-colors"
              title="Sign Out"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        )}
      </div>
    </header>
  );
};

export default Navbar;
