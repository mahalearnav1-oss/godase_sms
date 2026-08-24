import React, { useState, useEffect } from 'react';
import { X, UserPlus, Edit3, AlertCircle, Loader2 } from 'lucide-react';
import { Teacher, CreateTeacherInput, UpdateTeacherInput, TeacherGender } from '../../types/teacher';

interface TeacherModalProps {
  isOpen: boolean;
  teacher?: Teacher | null;
  onClose: () => void;
  onSubmit: (data: any) => Promise<void>;
  isLoading: boolean;
}

export const TeacherModal: React.FC<TeacherModalProps> = ({
  isOpen,
  teacher,
  onClose,
  onSubmit,
  isLoading,
}) => {
  const isEditMode = Boolean(teacher);

  const [formData, setFormData] = useState({
    employee_number: '',
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    qualification: '',
    specialization: '',
    gender: 'other' as TeacherGender,
    address: '',
    joining_date: new Date().toISOString().split('T')[0],
    username: '',
    password: '',
  });

  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (teacher) {
      const parts = (teacher.full_name || '').split(' ');
      setFormData({
        employee_number: teacher.employee_number || '',
        first_name: parts[0] || '',
        last_name: parts.slice(1).join(' ') || '',
        email: teacher.email || '',
        phone: teacher.phone || '',
        qualification: teacher.qualification || '',
        specialization: teacher.specialization || '',
        gender: teacher.gender || 'other',
        address: teacher.address || '',
        joining_date: teacher.joining_date ? teacher.joining_date.split('T')[0] : '',
        username: '',
        password: '',
      });
    } else {
      const randId = Math.floor(1000 + Math.random() * 9000);
      setFormData({
        employee_number: `EMP-2026-${randId}`,
        first_name: '',
        last_name: '',
        email: '',
        phone: '',
        qualification: '',
        specialization: '',
        gender: 'other',
        address: '',
        joining_date: new Date().toISOString().split('T')[0],
        username: '',
        password: '',
      });
    }
    setFormError(null);
  }, [teacher, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    // Validations
    if (!formData.employee_number.trim()) {
      setFormError('Employee ID is required');
      return;
    }
    if (!formData.first_name.trim()) {
      setFormError('First name is required');
      return;
    }
    if (!formData.last_name.trim()) {
      setFormError('Last name is required');
      return;
    }
    if (!formData.email.trim()) {
      setFormError('Email address is required');
      return;
    }

    if (!isEditMode && !formData.password.trim()) {
      setFormError('Password is required for new teacher login account');
      return;
    }

    try {
      if (isEditMode) {
        const updatePayload: UpdateTeacherInput = {
          employee_number: formData.employee_number.trim(),
          full_name: `${formData.first_name.trim()} ${formData.last_name.trim()}`,
          phone: formData.phone.trim() || undefined,
          qualification: formData.qualification.trim() || undefined,
          specialization: formData.specialization.trim() || undefined,
          gender: formData.gender,
          address: formData.address.trim() || undefined,
          joining_date: formData.joining_date || undefined,
        };
        await onSubmit(updatePayload);
      } else {
        const createPayload: CreateTeacherInput = {
          employee_number: formData.employee_number.trim(),
          full_name: `${formData.first_name.trim()} ${formData.last_name.trim()}`,
          email: formData.email.trim(),
          phone: formData.phone.trim() || 'N/A',
          date_of_birth: '1985-01-01',
          qualification: formData.qualification.trim() || 'Master Degree',
          specialization: formData.specialization.trim() || undefined,
          gender: formData.gender,
          address: formData.address.trim() || undefined,
          joining_date: formData.joining_date || new Date().toISOString().split('T')[0],
          password: formData.password,
        };
        await onSubmit(createPayload);
      }
    } catch (err: any) {
      setFormError(err?.message || 'Failed to save faculty record');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-2xl w-full shadow-xl overflow-hidden my-8">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-teal-50 text-teal-700 border border-teal-200/80">
              {isEditMode ? <Edit3 className="w-5 h-5" /> : <UserPlus className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                {isEditMode ? 'Edit Faculty Record' : 'Add New Teacher'}
              </h3>
              <p className="text-xs text-slate-500">
                {isEditMode
                  ? 'Update academic profile, qualification & contact details'
                  : 'Enroll a new faculty member and provision linked user credentials'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            disabled={isLoading}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors disabled:opacity-50"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {formError && (
            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{formError}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Employee Number */}
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">
                Employee Number / ID <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={formData.employee_number}
                onChange={(e) => setFormData({ ...formData, employee_number: e.target.value })}
                placeholder="e.g. EMP-2026-0042"
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-teal-500 font-mono"
                disabled={isLoading}
              />
            </div>

            {/* Full Name */}
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">
                Full Name <span className="text-rose-500">*</span>
              </label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={formData.first_name}
                  onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                  placeholder="First name"
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-teal-500"
                  disabled={isLoading}
                />
                <input
                  type="text"
                  value={formData.last_name}
                  onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
                  placeholder="Last name"
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-teal-500"
                  disabled={isLoading}
                />
              </div>
            </div>

            {/* Email Address */}
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">
                Institutional Email <span className="text-rose-500">*</span>
              </label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="faculty@university.edu"
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-teal-500 font-mono"
                disabled={isLoading}
              />
            </div>

            {/* Contact Phone */}
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">Phone Number</label>
              <input
                type="text"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="+1 (555) 019-8833"
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-teal-500 font-mono"
                disabled={isLoading}
              />
            </div>

            {/* Qualification */}
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">Degree / Qualification</label>
              <input
                type="text"
                value={formData.qualification}
                onChange={(e) => setFormData({ ...formData, qualification: e.target.value })}
                placeholder="e.g. Ph.D. in Computer Science, M.Tech"
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-teal-500"
                disabled={isLoading}
              />
            </div>

            {/* Specialization */}
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">Specialization Field</label>
              <input
                type="text"
                value={formData.specialization}
                onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
                placeholder="e.g. Machine Learning & Distributed Systems"
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-teal-500"
                disabled={isLoading}
              />
            </div>

            {/* Gender */}
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">Gender</label>
              <select
                value={formData.gender}
                onChange={(e) => setFormData({ ...formData, gender: e.target.value as TeacherGender })}
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-teal-500 capitalize"
                disabled={isLoading}
              >
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other / Prefer not to disclose</option>
              </select>
            </div>

            {/* Joining Date */}
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">Faculty Joining Date</label>
              <input
                type="date"
                value={formData.joining_date}
                onChange={(e) => setFormData({ ...formData, joining_date: e.target.value })}
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-teal-500 font-mono"
                disabled={isLoading}
              />
            </div>

            {/* Residential Address */}
            <div className="space-y-1 sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700">Office / Residential Address</label>
              <textarea
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                placeholder="Enter faculty office or residential address..."
                rows={2}
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-teal-500"
                disabled={isLoading}
              />
            </div>

            {/* User Account Provisioning (Create mode only) */}
            {!isEditMode && (
              <div className="sm:col-span-2 p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-700 font-mono">
                  Linked Teacher Login Account
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="block text-[11px] font-semibold text-slate-600">
                      Login Username (Optional, defaults to email)
                    </label>
                    <input
                      type="text"
                      value={formData.username}
                      onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                      placeholder="e.g. dr.watson"
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs text-slate-900 focus:ring-2 focus:ring-teal-500 focus:outline-hidden"
                      disabled={isLoading}
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[11px] font-semibold text-slate-600">
                      Initial Password <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="password"
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      placeholder="Min 6 characters"
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs text-slate-900 focus:ring-2 focus:ring-teal-500 focus:outline-hidden"
                      disabled={isLoading}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Modal Footer */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="btn-primary"
            >
              {isLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>{isEditMode ? 'Save Changes' : 'Enroll Teacher'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TeacherModal;
