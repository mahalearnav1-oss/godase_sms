import React, { useState, useEffect } from 'react';
import { X, Loader2, AlertCircle, BookOpen, Edit3 } from 'lucide-react';
import { Course, CreateCourseInput, UpdateCourseInput, Department, AcademicStatus } from '../../../types/academic';

interface CourseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CreateCourseInput | UpdateCourseInput) => Promise<void>;
  course?: Course | null;
  departments: Department[];
  isLoading: boolean;
}

export const CourseModal: React.FC<CourseModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  course,
  departments,
  isLoading,
}) => {
  const isEditMode = Boolean(course);

  const [formData, setFormData] = useState({
    department_id: '',
    name: '',
    code: '',
    duration_years: 3,
    description: '',
    status: 'active' as AcademicStatus,
  });

  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (course) {
      setFormData({
        department_id: course.department_id.toString(),
        name: course.name,
        code: course.code,
        duration_years: course.duration_years,
        description: course.description || '',
        status: course.status,
      });
    } else {
      setFormData({
        department_id: departments[0]?.id.toString() || '',
        name: '',
        code: '',
        duration_years: 3,
        description: '',
        status: 'active',
      });
    }
    setFormError(null);
  }, [course, departments, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!formData.department_id) {
      setFormError('Please select a parent department.');
      return;
    }
    if (!formData.name.trim()) {
      setFormError('Course name is required.');
      return;
    }
    if (!formData.code.trim()) {
      setFormError('Course code is required.');
      return;
    }
    if (!formData.duration_years || formData.duration_years <= 0) {
      setFormError('Course duration must be at least 1 year.');
      return;
    }

    try {
      await onSubmit({
        department_id: Number(formData.department_id),
        name: formData.name,
        code: formData.code,
        duration_years: Number(formData.duration_years),
        description: formData.description,
        status: formData.status,
      });
    } catch (err: any) {
      setFormError(err?.message || 'Failed to save course');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full shadow-xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100">
              {isEditMode ? <Edit3 className="w-5 h-5" /> : <BookOpen className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                {isEditMode ? 'Edit Course' : 'Add New Course'}
              </h3>
              <p className="text-xs text-slate-500">
                {isEditMode ? 'Update curriculum program details' : 'Define an academic program under a department'}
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

        {/* Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {formError && (
            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{formError}</span>
            </div>
          )}

          {/* Department Selector */}
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-700">
              Department <span className="text-rose-500">*</span>
            </label>
            <select
              value={formData.department_id}
              onChange={(e) => setFormData({ ...formData, department_id: e.target.value })}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              disabled={isLoading}
            >
              <option value="">Select Department</option>
              {departments
                .filter((d) => d.status === 'active' || (course && d.id === course.department_id))
                .map((dept) => (
                  <option key={dept.id} value={dept.id}>
                    {dept.name} ({dept.code})
                  </option>
                ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-700">
              Course Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. Diploma in Information Technology"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              disabled={isLoading}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">
                Course Code <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                placeholder="e.g. DIT"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono uppercase"
                disabled={isLoading}
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">
                Duration (Years) <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                min={1}
                max={6}
                value={formData.duration_years}
                onChange={(e) => setFormData({ ...formData, duration_years: Number(e.target.value) })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                disabled={isLoading}
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">
                Status
              </label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as AcademicStatus })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 capitalize"
                disabled={isLoading}
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-700">
              Description
            </label>
            <textarea
              rows={2}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Curriculum summary..."
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              disabled={isLoading}
            />
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white text-xs font-semibold rounded-xl shadow-sm transition-colors flex items-center gap-2 disabled:opacity-60"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <span>{isEditMode ? 'Update Course' : 'Create Course'}</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CourseModal;
