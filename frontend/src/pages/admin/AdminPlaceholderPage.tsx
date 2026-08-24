import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import AdminLayout from '../../layouts/AdminLayout';
import { Construction, ArrowLeft } from 'lucide-react';

interface AdminPlaceholderPageProps {
  moduleName?: string;
}

export const AdminPlaceholderPage: React.FC<AdminPlaceholderPageProps> = ({
  moduleName,
}) => {
  const location = useLocation();

  const getDerivedModuleName = () => {
    if (moduleName) return moduleName;
    const pathSegment = location.pathname.split('/').filter(Boolean).pop();
    if (!pathSegment) return 'Module';
    return pathSegment.charAt(0).toUpperCase() + pathSegment.slice(1);
  };

  const name = getDerivedModuleName();

  return (
    <AdminLayout title={`${name} Management`}>
      <div className="flex flex-col items-center justify-center min-h-[450px] bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-5 shadow-sm">
        <div className="p-4 rounded-2xl bg-amber-50 text-amber-600 border border-amber-200/80 shadow-sm">
          <Construction className="w-8 h-8" />
        </div>

        <div className="space-y-2 max-w-md">
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
            {name} Module
          </h2>
          <p className="text-sm text-slate-500 leading-relaxed">
            The {name} management interface and backend data pipelines are scheduled for implementation in a future development task.
          </p>
        </div>

        <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl text-xs text-slate-600 max-w-sm">
          <strong>Task 3 Scope:</strong> Admin Application Layout and Dashboard foundations active.
        </div>

        <Link
          to="/admin"
          className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-medium text-xs rounded-xl shadow-sm transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to Dashboard</span>
        </Link>
      </div>
    </AdminLayout>
  );
};

export default AdminPlaceholderPage;
