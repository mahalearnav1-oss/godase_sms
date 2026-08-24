import React from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Menu, Bell, LogOut, ChevronRight } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

interface AdminHeaderProps {
  title?: string;
  onToggleSidebar: () => void;
}

export const AdminHeader: React.FC<AdminHeaderProps> = ({
  onToggleSidebar,
}) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Extract breadcrumb section
  const getBreadcrumb = () => {
    const pathParts = location.pathname.split('/').filter(Boolean);
    if (pathParts.length <= 1) return null;
    const section = pathParts[1];
    const sectionName = section.charAt(0).toUpperCase() + section.slice(1).replace('-', ' ');
    return sectionName;
  };

  const breadcrumb = getBreadcrumb();

  return (
    <header className="h-15 bg-white border-b border-slate-200 sticky top-0 z-30 flex items-center justify-between px-4 sm:px-6 shadow-sm">
      {/* Left side: Hamburger (mobile) + Breadcrumbs / Title */}
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleSidebar}
          className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 lg:hidden transition-colors"
          title="Toggle sidebar navigation"
          aria-label="Toggle navigation"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-1.5 text-xs">
          <Link
            to="/admin"
            className="text-slate-400 hover:text-slate-700 font-medium transition-colors hidden sm:inline"
          >
            Admin
          </Link>
          {breadcrumb && (
            <>
              <ChevronRight className="w-3 h-3 text-slate-300 hidden sm:inline" />
              <span className="text-slate-800 font-semibold">{breadcrumb}</span>
            </>
          )}
        </div>
      </div>

      {/* Right side: Notifications + User Profile Pill + Sign Out */}
      <div className="flex items-center gap-2.5 sm:gap-3.5">
        {/* Notification Bell */}
        <Link
          to="/admin/notices"
          className="relative p-2 rounded-xl text-slate-500 hover:text-teal-700 hover:bg-teal-50 transition-colors"
          title="Campus Announcements"
        >
          <Bell className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-teal-600 ring-2 ring-white" />
        </Link>

        {/* Separator */}
        <div className="h-5 w-px bg-slate-200" />

        {/* User Info Capsule */}
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-teal-700 text-white flex items-center justify-center font-bold text-xs shadow-sm">
            {(user?.username || 'A').charAt(0).toUpperCase()}
          </div>

          <div className="hidden sm:block text-left">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold text-slate-900 block leading-tight">
                {user?.username || 'Administrator'}
              </span>
              <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-teal-50 text-teal-800 border border-teal-200/80 uppercase font-mono">
                Admin
              </span>
            </div>
            <span className="text-[10px] text-slate-400 block leading-tight truncate max-w-[140px]">
              {user?.email || 'admin@sms.com'}
            </span>
          </div>

          {/* Logout Button */}
          <button
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:text-rose-600 hover:bg-rose-50 border border-slate-200 hover:border-rose-200 rounded-lg transition-all ml-1 shadow-sm"
            title="Sign out of Admin Portal"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
};

export default AdminHeader;
