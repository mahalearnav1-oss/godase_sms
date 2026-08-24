import React, { useState, useEffect, useCallback } from 'react';
import AdminLayout from '../../layouts/AdminLayout';
import PageHeader from '../../components/common/PageHeader';
import FilterToolbar from '../../components/common/FilterToolbar';
import EmptyState from '../../components/common/EmptyState';
import { academicService } from '../../services/academic.service';
import { teacherService } from '../../services/teacher.service';
import { TeacherAssignment, Subject, ClassEntity } from '../../types/academic';
import { Teacher } from '../../types/teacher';
import { BookmarkCheck, Trash2, AlertCircle, CheckCircle2, RefreshCw, Inbox, UserPlus } from 'lucide-react';

export const TeacherAssignmentsPage: React.FC = () => {
  const [assignments, setAssignments] = useState<TeacherAssignment[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [classes, setClasses] = useState<ClassEntity[]>([]);

  const [selectedTeacherId, setSelectedTeacherId] = useState<string>('');
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>('');
  const [selectedClassId, setSelectedClassId] = useState<string>('');

  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const [formError, setFormError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Load dropdown resources
  useEffect(() => {
    Promise.all([
      teacherService.getTeachers({ status: 'active', limit: 100 }),
      academicService.getSubjects({ status: 'active', limit: 100 }),
      academicService.getClasses({ status: 'active', limit: 100 }),
    ]).then(([tRes, sRes, cRes]) => {
      setTeachers(tRes.teachers);
      setSubjects(sRes.subjects);
      setClasses(cRes.classes);
      if (tRes.teachers.length > 0) setSelectedTeacherId(tRes.teachers[0].id.toString());
      if (sRes.subjects.length > 0) setSelectedSubjectId(sRes.subjects[0].id.toString());
      if (cRes.classes.length > 0) setSelectedClassId(cRes.classes[0].id.toString());
    }).catch(() => {});
  }, []);

  const fetchAssignments = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const data = await academicService.getTeacherAssignments({
        search: searchTerm || undefined,
      });
      setAssignments(data);
    } catch (err: any) {
      setErrorMessage(err?.message || 'Unable to load teacher assignments.');
    } finally {
      setIsLoading(false);
    }
  }, [searchTerm]);

  useEffect(() => {
    fetchAssignments();
  }, [fetchAssignments]);

  const handleAssign = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSuccessMessage(null);

    if (!selectedTeacherId || !selectedSubjectId || !selectedClassId) {
      setFormError('Please select a teacher, subject, and class.');
      return;
    }

    setIsSubmitting(true);
    try {
      await academicService.createTeacherAssignment({
        teacher_id: Number(selectedTeacherId),
        subject_id: Number(selectedSubjectId),
        class_id: Number(selectedClassId),
      });
      setSuccessMessage('Teacher successfully assigned to subject and class.');
      setTimeout(() => setSuccessMessage(null), 4000);
      fetchAssignments();
    } catch (err: any) {
      setFormError(err?.message || 'Failed to assign teacher');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteAssignment = async (id: number) => {
    setDeletingId(id);
    try {
      await academicService.deleteTeacherAssignment(id);
      fetchAssignments();
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to remove assignment');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <AdminLayout title="Teacher Assignments">
      <div className="space-y-6">
        
        {/* Page Header */}
        <PageHeader
          eyebrow="FACULTY ALLOCATION"
          title="Teacher Course Assignments"
          description="Map instructional faculty members to specific academic subjects and classroom divisions."
          icon={BookmarkCheck}
          actions={
            <button
              onClick={() => fetchAssignments()}
              className="btn-secondary"
              title="Refresh assignments"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
          }
        />

        {/* Top Assignment Form Card */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <UserPlus className="w-4 h-4 text-teal-700" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 font-mono">
              Allocate Teacher to Class & Subject
            </h3>
          </div>

          {successMessage && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs rounded-xl flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{successMessage}</span>
            </div>
          )}

          {formError && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          <form onSubmit={handleAssign} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-500 tracking-wider mb-1 font-mono">
                Faculty Member
              </label>
              <select
                value={selectedTeacherId}
                onChange={(e) => setSelectedTeacherId(e.target.value)}
                disabled={isSubmitting || teachers.length === 0}
                className="w-full text-xs px-2.5 py-2 bg-white border border-slate-300 rounded-lg text-slate-800 focus:bg-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500"
              >
                {teachers.length === 0 ? (
                  <option value="">No Active Teachers</option>
                ) : (
                  teachers.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.full_name} ({t.employee_number})
                    </option>
                  ))
                )}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-500 tracking-wider mb-1 font-mono">
                Subject Module
              </label>
              <select
                value={selectedSubjectId}
                onChange={(e) => setSelectedSubjectId(e.target.value)}
                disabled={isSubmitting || subjects.length === 0}
                className="w-full text-xs px-2.5 py-2 bg-white border border-slate-300 rounded-lg text-slate-800 focus:bg-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500"
              >
                {subjects.length === 0 ? (
                  <option value="">No Active Subjects</option>
                ) : (
                  subjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.code} - {s.name}
                    </option>
                  ))
                )}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-500 tracking-wider mb-1 font-mono">
                Class / Batch
              </label>
              <select
                value={selectedClassId}
                onChange={(e) => setSelectedClassId(e.target.value)}
                disabled={isSubmitting || classes.length === 0}
                className="w-full text-xs px-2.5 py-2 bg-white border border-slate-300 rounded-lg text-slate-800 focus:bg-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500"
              >
                {classes.length === 0 ? (
                  <option value="">No Active Classes</option>
                ) : (
                  classes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} (Div {c.division})
                    </option>
                  ))
                )}
              </select>
            </div>

            <div className="flex items-end">
              <button
                type="submit"
                disabled={isSubmitting || teachers.length === 0 || subjects.length === 0 || classes.length === 0}
                className="w-full btn-primary"
              >
                {isSubmitting ? 'Allocating...' : 'Assign Faculty'}
              </button>
            </div>
          </form>
        </div>

        {/* Filter Controls Toolbar */}
        <FilterToolbar
          searchValue={searchTerm}
          onSearchChange={setSearchTerm}
          searchPlaceholder="Filter assignments by teacher name, subject, or class..."
          activeFilterCount={searchTerm ? 1 : 0}
          onClearFilters={() => setSearchTerm('')}
          totalResults={assignments.length}
        />

        {/* Error Alert */}
        {errorMessage && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
            <button
              onClick={() => fetchAssignments()}
              className="px-2.5 py-1 bg-rose-100 hover:bg-rose-200 font-bold rounded-lg"
            >
              Retry
            </button>
          </div>
        )}

        {/* Assignments Table / Empty State */}
        {isLoading ? (
          <div className="p-16 text-center text-xs text-slate-500 bg-white border border-slate-200 rounded-xl flex items-center justify-center gap-2 shadow-sm">
            <RefreshCw className="w-4 h-4 animate-spin text-teal-600" />
            <span>Loading allocations...</span>
          </div>
        ) : assignments.length === 0 ? (
          <EmptyState
            icon={Inbox}
            title={searchTerm ? 'No matching assignments' : 'No teacher assignments'}
            description="Use the allocation form above to map faculty members to class subjects."
          />
        ) : (
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="sms-table">
                <thead>
                  <tr>
                    <th className="py-3 px-4">Faculty Member</th>
                    <th className="py-3 px-4">Subject Module</th>
                    <th className="py-3 px-4">Class & Division</th>
                    <th className="py-3 px-4">Allocated Date</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {assignments.map((a) => (
                    <tr key={a.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-4 font-bold text-slate-900 whitespace-nowrap">
                        {a.teacher_name}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span className="font-semibold text-slate-800 block text-xs">{a.subject_name}</span>
                        <span className="font-mono text-[10px] text-slate-400">{a.subject_code}</span>
                      </td>
                      <td className="py-3 px-4 font-semibold text-slate-800 whitespace-nowrap">
                        {a.class_name}
                      </td>
                      <td className="py-3 px-4 text-slate-500 whitespace-nowrap font-mono text-[11px]">
                        {a.created_at ? new Date(a.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—'}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <button
                          onClick={() => handleDeleteAssignment(a.id)}
                          disabled={deletingId === a.id}
                          className="btn-ghost text-rose-500 hover:text-rose-700 hover:bg-rose-50"
                          title="Remove Assignment"
                          aria-label="Remove Assignment"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </div>
    </AdminLayout>
  );
};

export default TeacherAssignmentsPage;
