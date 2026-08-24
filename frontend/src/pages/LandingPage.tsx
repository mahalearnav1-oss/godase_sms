import React from 'react';
import { Link } from 'react-router-dom';
import { 
  Server, 
  Layers, 
  Database, 
  CheckCircle2, 
  RefreshCw, 
  ExternalLink,
  Code2,
  Cpu,
  LogIn
} from 'lucide-react';
import { useHealthCheck } from '../hooks/useHealthCheck';
import { StatusBadge } from '../components/common/StatusBadge';

export const LandingPage: React.FC = () => {
  const { data: healthData, loading, error, refetch } = useHealthCheck();

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-6 md:p-12">
      <div className="w-full max-w-3xl space-y-8">
        
        {/* Core Verification Banner */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-teal-50 border border-teal-200/80 text-teal-800 rounded-full text-xs font-semibold tracking-wide uppercase font-mono">
            <CheckCircle2 className="w-4 h-4 text-teal-600" />
            Institutional Platform Active
          </div>
          
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-900">
            Student Management System
          </h1>
          
          <p className="text-lg md:text-xl font-medium text-teal-700">
            Midnight Academic Edition
          </p>
          
          <p className="text-sm text-slate-500 max-w-lg mx-auto">
            Comprehensive institutional management software for academic programs, faculty allocation, attendance, examinations, and analytics.
          </p>

          <div className="pt-2">
            <Link
              to="/login"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-teal-600 hover:bg-teal-700 active:bg-teal-800 text-white font-medium text-xs rounded-xl shadow-sm transition-colors"
            >
              <LogIn className="w-4 h-4" />
              <span>Go to Portal Login</span>
            </Link>
          </div>
        </div>

        {/* System Health Check & Status Card */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-teal-50 text-teal-700 border border-teal-200/80">
                <Cpu className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Full-Stack Health Status
                </h2>
                <p className="text-xs text-slate-500">
                  Real-time connectivity between Frontend, Backend, and Database
                </p>
              </div>
            </div>

            <button
              onClick={() => refetch()}
              disabled={loading}
              className="btn-secondary py-1.5 px-3 text-xs"
              title="Re-check backend health"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Frontend Status */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                  <Layers className="w-4 h-4 text-teal-600" />
                  Frontend
                </div>
                <StatusBadge status="healthy" text="Running" />
              </div>
              <p className="text-xs text-slate-500 font-mono">
                Vite + React 18 + TS
              </p>
            </div>

            {/* Backend Status */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                  <Server className="w-4 h-4 text-teal-600" />
                  Backend API
                </div>
                {loading ? (
                  <StatusBadge status="loading" />
                ) : error ? (
                  <StatusBadge status="error" text="Offline" />
                ) : (
                  <StatusBadge status="healthy" text="Online" />
                )}
              </div>
              <p className="text-xs text-slate-500 font-mono">
                {error ? 'Cannot reach /api/health' : (healthData?.message || 'Express + TS Server')}
              </p>
            </div>

            {/* Database Status */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                  <Database className="w-4 h-4 text-teal-600" />
                  Database
                </div>
                {loading ? (
                  <StatusBadge status="loading" />
                ) : error ? (
                  <StatusBadge status="degraded" text="Configured" />
                ) : healthData?.data?.database?.connected ? (
                  <StatusBadge status="healthy" text="Connected" />
                ) : (
                  <StatusBadge status="degraded" text="Configured" />
                )}
              </div>
              <p className="text-xs text-slate-500 font-mono">
                {healthData?.data?.database?.connected
                  ? 'MySQL Pool Connected'
                  : 'Ready (Connection Pool Configured)'}
              </p>
            </div>
          </div>

          {/* Backend Response Details */}
          {healthData && (
            <div className="p-3.5 bg-[#0B1324] border border-[#111C32] text-slate-200 rounded-xl font-mono text-xs overflow-x-auto space-y-1">
              <div className="text-slate-400 text-[11px] pb-1 border-b border-slate-800 flex justify-between">
                <span>GET /api/health Response:</span>
                <span className="text-teal-400">200 OK</span>
              </div>
              <pre className="pt-1 text-teal-300">
                {JSON.stringify(
                  {
                    success: healthData.success,
                    message: healthData.message,
                    timestamp: healthData.data?.timestamp,
                    uptimeSeconds: healthData.data?.uptimeSeconds,
                    environment: healthData.data?.environment,
                  },
                  null,
                  2
                )}
              </pre>
            </div>
          )}
        </div>

        {/* Tech Stack Reference & Next Steps */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-2 shadow-sm">
            <div className="flex items-center gap-2 text-slate-900 font-semibold text-sm">
              <Code2 className="w-4 h-4 text-teal-700" />
              Technology Stack
            </div>
            <ul className="text-xs text-slate-600 space-y-1">
              <li>&bull; <strong className="text-slate-700">Frontend:</strong> React, TypeScript, Vite, Tailwind CSS</li>
              <li>&bull; <strong className="text-slate-700">Auth & API:</strong> JWT, Bcrypt, Axios, React Router</li>
              <li>&bull; <strong className="text-slate-700">Backend:</strong> Node.js, Express.js, TypeScript</li>
              <li>&bull; <strong className="text-slate-700">Database:</strong> MySQL (Full Academic Relational Schema)</li>
            </ul>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-2 shadow-sm">
            <div className="flex items-center gap-2 text-slate-900 font-semibold text-sm">
              <ExternalLink className="w-4 h-4 text-teal-700" />
              Role-Based Access Control
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Full Role-Based Access Control (Admin, Faculty Teacher, Student) with JWT session restoration and secure route protection.
            </p>
          </div>
        </div>

      </div>
    </div>
  );
};

export default LandingPage;
