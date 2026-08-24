import React, { useState, useEffect, useCallback } from 'react';
import AdminLayout from '../../layouts/AdminLayout';
import PageHeader from '../../components/common/PageHeader';
import StatCard from '../../components/admin/StatCard';
import AttendanceOverview from '../../components/admin/AttendanceOverview';
import RecentActivity from '../../components/admin/RecentActivity';
import QuickActions from '../../components/admin/QuickActions';
import RecentNoticesWidget from '../../components/admin/RecentNoticesWidget';
import UpcomingExamsWidget from '../../components/admin/UpcomingExamsWidget';
import { dashboardService } from '../../services/dashboard.service';
import { AdminDashboardStats } from '../../types/dashboard';
import { Users, UserCheck, BookOpen, School, AlertCircle, RefreshCw, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

export const AdminDashboard: React.FC = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<AdminDashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const fetchStats = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const data = await dashboardService.getAdminStats();
      setStats(data);
    } catch (error: any) {
      setErrorMessage(
        error?.message || 'Unable to load dashboard data. Try again.'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const currentDateFormatted = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <AdminLayout title="Dashboard">
      <div className="space-y-6">
        
        {/* Page Header */}
        <PageHeader
          eyebrow="CAMPUS OVERVIEW"
          title={`Welcome back, ${user?.username || 'Admin'}! 👋`}
          description={`Institutional academic overview, attendance standing, and administrative summary for ${currentDateFormatted}.`}
          icon={LayoutDashboard}
          actions={
            <button
              onClick={() => fetchStats()}
              disabled={isLoading}
              className="btn-secondary"
              title="Refresh dashboard metrics"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              <span>Refresh Metrics</span>
            </button>
          }
        />

        {/* API Error State Alert */}
        {errorMessage && (
          <div className="flex items-center justify-between p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
            <div className="flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
            <button
              onClick={() => fetchStats()}
              className="px-2.5 py-1 bg-rose-100 hover:bg-rose-200 text-rose-800 font-semibold rounded-lg transition-colors"
            >
              Retry
            </button>
          </div>
        )}

        {/* Top 4 Statistic Cards: Clean White Cards with Restrained Accents */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Active Students"
            value={stats?.students ?? 0}
            icon={Users}
            subtitle="Enrolled active cohort"
            colorClass="text-teal-700"
            iconBgClass="bg-teal-50 border-teal-200/80"
            isLoading={isLoading}
          />
          <StatCard
            title="Faculty Teachers"
            value={stats?.teachers ?? 0}
            icon={UserCheck}
            subtitle="Instructional staff"
            colorClass="text-cyan-700"
            iconBgClass="bg-cyan-50 border-cyan-200/80"
            isLoading={isLoading}
          />
          <StatCard
            title="Academic Courses"
            value={stats?.courses ?? 0}
            icon={BookOpen}
            subtitle="Degree & diploma curricula"
            colorClass="text-emerald-700"
            iconBgClass="bg-emerald-50 border-emerald-200/80"
            isLoading={isLoading}
          />
          <StatCard
            title="Active Classes"
            value={stats?.classes ?? 0}
            icon={School}
            subtitle="Classrooms & divisions"
            colorClass="text-slate-700"
            iconBgClass="bg-slate-100 border-slate-200"
            isLoading={isLoading}
          />
        </div>

        {/* Middle Section: Attendance Overview & Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <AttendanceOverview />
          <RecentActivity />
        </div>

        {/* Upcoming Examinations & Recent Notices Broadcast */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <UpcomingExamsWidget />
          <RecentNoticesWidget />
        </div>

        {/* Bottom Section: Quick Actions */}
        <QuickActions />

      </div>
    </AdminLayout>
  );
};

export default AdminDashboard;
