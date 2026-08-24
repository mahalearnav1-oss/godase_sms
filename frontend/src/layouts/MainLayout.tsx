import React from 'react';
import { GraduationCap } from 'lucide-react';

interface MainLayoutProps {
  children: React.ReactNode;
}

export const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen flex flex-col bg-[#F5F7FA] text-slate-800">
      {/* Top Navigation Bar */}
      <header className="border-b border-slate-200 bg-white sticky top-0 z-10">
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
                Midnight Academic Platform
              </span>
            </div>
          </div>
          <div className="text-xs font-mono font-medium px-2.5 py-1 bg-slate-100 text-slate-700 rounded-md border border-slate-200">
            v1.0.0 Institutional
          </div>
        </div>
      </header>

      {/* Main Content Body */}
      <main className="flex-1 flex flex-col">{children}</main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-4 text-center text-xs text-slate-500">
        <div className="max-w-6xl mx-auto px-4">
          Student Management System &copy; {new Date().getFullYear()} &bull; Academic Portal
        </div>
      </footer>
    </div>
  );
};

export default MainLayout;
