import React from 'react';
import Navbar from '../components/common/Navbar';
import { ShieldCheck, UserCheck, KeyRound } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

export const AdminPage: React.FC = () => {
  const { user } = useAuth();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <main className="flex-1 max-w-4xl w-full mx-auto p-6 md:p-10 flex flex-col items-center justify-center text-center">
        <div className="bg-white border border-slate-200 rounded-2xl p-8 sm:p-12 shadow-sm w-full max-w-xl space-y-6">
          <div className="inline-flex p-3 rounded-2xl bg-purple-50 text-purple-600 border border-purple-100 shadow-sm">
            <ShieldCheck className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">
              Admin Area
            </h1>
            <p className="text-sm text-slate-500">
              Authenticated successfully with administrator permissions.
            </p>
          </div>

          {/* User Info Details Box */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-left space-y-2 text-xs font-mono">
            <div className="flex items-center justify-between text-slate-600 border-b border-slate-200 pb-2">
              <span className="font-semibold flex items-center gap-1.5 font-sans">
                <UserCheck className="w-3.5 h-3.5 text-purple-600" />
                Session Principal
              </span>
              <span className="px-2 py-0.5 rounded bg-purple-100 text-purple-700 font-bold uppercase text-[10px]">
                {user?.role}
              </span>
            </div>
            <div className="text-slate-700 pt-1 space-y-1">
              <div><strong className="font-sans">Email:</strong> {user?.email}</div>
              <div><strong className="font-sans">Username:</strong> {user?.username}</div>
              <div><strong className="font-sans">Account ID:</strong> #{user?.id}</div>
            </div>
          </div>

          <div className="flex items-center justify-center gap-1 text-xs text-slate-400">
            <KeyRound className="w-3.5 h-3.5 text-slate-400" />
            <span>Task 2 Authentication Guard Active &bull; Role Verified</span>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminPage;
