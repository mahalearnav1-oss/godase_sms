import React, { useState, useEffect } from 'react';
import { X, Loader2, AlertCircle, Layers, Edit3 } from 'lucide-react';
import { ClassEntity, CreateClassInput, UpdateClassInput, Course, AcademicStatus } from '../../../types/academic';

interface ClassModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CreateClassInput | UpdateClassInput) => Promise<void>;
  classEntity?: ClassEntity | null;
  courses: Course[];
  isLoading: boolean;
}

export const ClassModal: React.FC<ClassModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  classEntity,
  courses,
  isLoading,
}) => {
  const isEditMode = Boolean(classEntity);

  const [formData, setFormData] = useState({
    course_id: '',
    name: '',
    academic_year: '2026-27',
    semester: 1,
    division: 'A',
    status: 'active' as AcademicStatus,
  });

  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (classEntity) {
      setFormData({
        course_id: classEntity.course_id.toString(),
        name: classEntity.name,
        academic_year: classEntity.academic_year,
        semester: classEntity.semester,
        division: classEntity.division,
        status: classEntity.status,
      });
    } else {
      setFormData({
        course_id: courses[0]?.id.toString() || '',
        name: '',
        academic_year: '2026-27',
        semester: 1,
        division: 'A',
        status: 'active',
      });
    }
    setFormError(null);
  }, [classEntity, courses, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!formData.course_id) {
      setFormError('Please select a parent course.');
      return;
    }
    if (!formData.name.trim()) {
      setFormError('Class name / label is required.');
      return;
    }
    if (!formData.academic_year.trim()) {
      setFormError('Academic year is required (e.g. 2026-27).');
      return;
    }
    if (!formData.semester || formData.semester <= 0) {
      setFormError('Semester must be a positive integer.');
      return;
    }
    if (!formData.division.trim()) {
      setFormError('Division identifier is required.');
      return;
    }

    try {
      await onSubmit({
        course_id: Number(formData.course_id),
        name: formData.name,
        academic_year: formData.academic_year,
        semester: Number(formData.semester),
        division: formData.division.toUpperCase(),
        status: formData.status,
      });
    } catch (err: any) {
      setFormError(err?.message || 'Failed to save class');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full shadow-xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100">
              {isEditMode ? <Edit3 className="w-5 h-5" /> : <Layers className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                {isEditMode ? 'Edit Class / Division' : 'Add New Class / Division'}
              </h3>
              <p className="text-xs text-slate-500">
                {isEditMode ? 'Update class division and academic cohort' : 'Provision a class cohort under an academic course'}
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

          {/* Course Selector */}
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-700">
              Course / Program <span className="text-rose-500">*</span>
            </label>
            <select
              value={formData.course_id}
              onChange={(e) => setFormData({ ...formData, course_id: e.target.value })}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              disabled={isLoading}
            >
              <option value="">Select Course</option>
              {courses
                .filter((c) => c.status === 'active' || (classEntity && c.id === classEntity.course_id))
                .map((course) => (
                  <option key={course.id} value={course.id}>
                    {course.name} ({course.code})
                  </option>
                ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-700">
              Class Label / Identifier <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. SY-IT-A"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              disabled={isLoading}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">
                Academic Year <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={formData.academic_year}
                onChange={(e) => setFormData({ ...formData, academic_year: e.target.value })}
                placeholder="2026-27"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono"
                disabled={isLoading}
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">
                Semester <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                min={1}
                max={12}
                value={formData.semester}
                onChange={(e) => setFormData({ ...formData, semester: Number(e.target.value) })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                disabled={isLoading}
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">
                Division <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={formData.division}
                onChange={(e) => setFormData({ ...formData, division: e.target.value.toUpperCase() })}
                placeholder="A"
                maxLength={5}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono uppercase"
                disabled={isLoading}
              />
            </div>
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
                <span>{isEditMode ? 'Update Class' : 'Create Class'}</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ClassModal;
