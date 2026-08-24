import React, { useState, useEffect } from 'react';
import AdminLayout from '../../layouts/AdminLayout';
import PageHeader from '../../components/common/PageHeader';
import { useAuth } from '../../hooks/useAuth';
import { settingsService } from '../../services/settings.service';
import { SystemSettings, AdminProfile } from '../../types/settings';
import {
  Sliders,
  Building,
  User,
  KeyRound,
  ShieldCheck,
  Save,
  Lock,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const { user } = useAuth();

  const [systemSettings, setSystemSettings] = useState<SystemSettings | null>(null);
  const [profile, setProfile] = useState<AdminProfile | null>(null);

  // Form states
  const [systemName, setSystemName] = useState<string>('');
  const [academicYear, setAcademicYear] = useState<string>('');

  const [currentPassword, setCurrentPassword] = useState<string>('');
  const [newPassword, setNewPassword] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');

  // Status states
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSavingSettings, setIsSavingSettings] = useState<boolean>(false);
  const [isChangingPassword, setIsChangingPassword] = useState<boolean>(false);

  const [settingsSuccess, setSettingsSuccess] = useState<string | null>(null);
  const [settingsError, setSettingsError] = useState<string | null>(null);

  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [settingsData, profileData] = await Promise.all([
        settingsService.getSystemSettings().catch(() => null),
        settingsService.getProfile().catch(() => null),
      ]);

      if (settingsData) {
        setSystemSettings(settingsData);
        setSystemName(settingsData.systemName);
        setAcademicYear(settingsData.academicYear);
      } else {
        // Fallback default
        setSystemName('Apex University Management Portal');
        setAcademicYear('2026-27');
      }

      if (profileData) {
        setProfile(profileData);
      } else if (user) {
        setProfile({
          id: user.id,
          username: user.username,
          email: user.email,
          role: user.role,
          created_at: new Date().toISOString(),
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user]);

  const handleUpdateSystemSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!systemName.trim()) {
      setSettingsError('Institution name is required');
      return;
    }

    setIsSavingSettings(true);
    setSettingsSuccess(null);
    setSettingsError(null);

    try {
      const updated = await settingsService.updateSystemSettings({
        systemName: systemName.trim(),
        academicYear,
      });
      setSystemSettings(updated);
      setSettingsSuccess('Institution settings successfully updated and saved');
    } catch (err: any) {
      setSettingsError(err?.message || 'Failed to update institution settings');
    } finally {
      setIsSavingSettings(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordSuccess(null);
    setPasswordError(null);

    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordError('Please fill in all password fields');
      return;
    }

    if (newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters');
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError('New password and confirmation do not match');
      return;
    }

    setIsChangingPassword(true);
    try {
      await settingsService.changePassword({
        currentPassword,
        newPassword,
      });
      setPasswordSuccess('Password successfully updated');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      setPasswordError(err?.message || 'Failed to update password');
    } finally {
      setIsChangingPassword(false);
    }
  };

  return (
    <AdminLayout title="System Settings">
      <div className="space-y-6">
        
        {/* Page Header */}
        <PageHeader
          eyebrow="CONFIGURATION & PREFERENCES"
          title="System Settings & Security"
          description="Manage institutional branding, active academic year defaults, and admin profile credentials."
          icon={Sliders}
          actions={
            <button
              onClick={loadData}
              className="btn-secondary"
              title="Refresh settings"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
          }
        />

        {isLoading ? (
          <div className="p-16 text-center text-xs text-slate-500 bg-white border border-slate-200 rounded-xl flex items-center justify-center gap-2 shadow-sm">
            <RefreshCw className="w-4 h-4 animate-spin text-teal-600" />
            <span>Loading system settings...</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Left Column: Admin Profile Card */}
            <div className="space-y-6">
              <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                  <User className="w-4 h-4 text-teal-700" />
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 font-mono">
                    Admin Profile
                  </h3>
                </div>

                {profile ? (
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-teal-700 text-white font-bold flex items-center justify-center text-base shadow-sm">
                        {profile.username.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div className="font-bold text-slate-900 text-sm capitalize">{profile.username}</div>
                        <div className="text-xs text-slate-500 font-mono">{profile.email}</div>
                        <div className="inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-teal-50 text-teal-700 border border-teal-200/80 uppercase font-mono">
                          <ShieldCheck className="w-3 h-3" />
                          <span>{profile.role}</span>
                        </div>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-100 space-y-2 text-xs">
                      <div className="flex items-center justify-between text-slate-500">
                        <span>User ID</span>
                        <span className="font-mono text-slate-800">#{profile.id}</span>
                      </div>
                      <div className="flex items-center justify-between text-slate-500">
                        <span>Role Permissions</span>
                        <span className="font-semibold text-emerald-700">Full System Control</span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-xs text-slate-400">Profile data unavailable</div>
                )}
              </div>

              {/* Quick Info Capsule */}
              <div className="bg-[#0B1324] border border-[#111C32] text-white rounded-xl p-5 space-y-2 shadow-sm">
                <div className="text-xs font-bold uppercase tracking-wider text-teal-400 font-mono">
                  System Schema Version
                </div>
                <div className="text-lg font-black tracking-tight font-mono">
                  {systemSettings?.schemaVersion || 'v1.0.0 Institutional'}
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Enterprise-grade academic management platform built for accredited universities and colleges.
                </p>
              </div>
            </div>

            {/* Right 2 Columns: Forms */}
            <div className="lg:col-span-2 space-y-6">
              
              {/* Form 1: Institutional Settings */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                  <Building className="w-4 h-4 text-teal-700" />
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 font-mono">
                    Institutional Configurations
                  </h3>
                </div>

                {settingsSuccess && (
                  <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs rounded-xl flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>{settingsSuccess}</span>
                  </div>
                )}

                {settingsError && (
                  <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{settingsError}</span>
                  </div>
                )}

                <form onSubmit={handleUpdateSystemSettings} className="space-y-4">
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-slate-500 tracking-wider mb-1 font-mono">
                      Institution Name
                    </label>
                    <input
                      type="text"
                      value={systemName}
                      onChange={(e) => setSystemName(e.target.value)}
                      placeholder="e.g. Apex Institute of Engineering & Technology"
                      className="w-full text-xs px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 focus:bg-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500"
                    />
                    <span className="text-[10px] text-slate-400 mt-1 block">
                      Displayed on student report cards, headers, and public announcements.
                    </span>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase text-slate-500 tracking-wider mb-1 font-mono">
                      Active Academic Year
                    </label>
                    <select
                      value={academicYear}
                      onChange={(e) => setAcademicYear(e.target.value)}
                      className="w-full text-xs px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 focus:bg-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500 font-mono"
                    >
                      <option value="2026-27">2026-27 (Current Term)</option>
                      <option value="2025-26">2025-26</option>
                      <option value="2024-25">2024-25</option>
                    </select>
                    <span className="text-[10px] text-slate-400 mt-1 block">
                      Default term applied to new enrollments, timetables, and exam periods.
                    </span>
                  </div>

                  <div className="pt-2 flex justify-end">
                    <button
                      type="submit"
                      disabled={isSavingSettings}
                      className="btn-primary"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>{isSavingSettings ? 'Saving...' : 'Save Configurations'}</span>
                    </button>
                  </div>
                </form>
              </div>

              {/* Form 2: Security & Password */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                  <KeyRound className="w-4 h-4 text-teal-700" />
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 font-mono">
                    Security & Password Change
                  </h3>
                </div>

                {passwordSuccess && (
                  <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs rounded-xl flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>{passwordSuccess}</span>
                  </div>
                )}

                {passwordError && (
                  <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{passwordError}</span>
                  </div>
                )}

                <form onSubmit={handleChangePassword} className="space-y-4">
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-slate-500 tracking-wider mb-1 font-mono">
                      Current Password
                    </label>
                    <input
                      type="password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder="Enter your existing password"
                      className="w-full text-xs px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 focus:bg-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold uppercase text-slate-500 tracking-wider mb-1 font-mono">
                        New Password
                      </label>
                      <input
                        type="password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="Min 6 characters"
                        className="w-full text-xs px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 focus:bg-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold uppercase text-slate-500 tracking-wider mb-1 font-mono">
                        Confirm New Password
                      </label>
                      <input
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Re-enter new password"
                        className="w-full text-xs px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 focus:bg-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500"
                      />
                    </div>
                  </div>

                  <div className="pt-2 flex justify-end">
                    <button
                      type="submit"
                      disabled={isChangingPassword}
                      className="btn-primary"
                    >
                      <Lock className="w-3.5 h-3.5" />
                      <span>{isChangingPassword ? 'Updating...' : 'Update Password'}</span>
                    </button>
                  </div>
                </form>
              </div>

            </div>

          </div>
        )}

      </div>
    </AdminLayout>
  );
};

export default SettingsPage;
