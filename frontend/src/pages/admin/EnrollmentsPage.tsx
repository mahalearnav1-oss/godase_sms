import React, { useState, useEffect, useCallback } from 'react';
import AdminLayout from '../../layouts/AdminLayout';
import PageHeader from '../../components/common/PageHeader';
import FilterToolbar from '../../components/common/FilterToolbar';
import EmptyState from '../../components/common/EmptyState';
import StatusBadge from '../../components/common/StatusBadge';
import EnrollModal from '../../components/admin/enrollment/EnrollModal';
import TransferModal from '../../components/admin/enrollment/TransferModal';
import EnrollmentStatusDialog from '../../components/admin/enrollment/EnrollmentStatusDialog';
import { enrollmentService } from '../../services/enrollment.service';
import { academicService } from '../../services/academic.service';
import { Enrollment, EnrollmentStatus, CreateEnrollmentInput, TransferEnrollmentInput } from '../../types/enrollment';
import { Course, ClassEntity } from '../../types/academic';
import {
  UserPlus,
  Plus,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  RefreshCw,
  ArrowRightLeft,
  CheckCircle2,
  XCircle,
  Inbox,
} from 'lucide-react';

export const EnrollmentsPage: React.FC = () => {
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [classes, setClasses] = useState<ClassEntity[]>([]);

  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });

  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [yearFilter, setYearFilter] = useState('');
  const [courseFilter, setCourseFilter] = useState<number | ''>('');
  const [classFilter, setClassFilter] = useState<number | ''>('');
  const [statusFilter, setStatusFilter] = useState<EnrollmentStatus | ''>('');

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Modal & Dialog state
  const [isEnrollModalOpen, setIsEnrollModalOpen] = useState(false);
  const [transferTarget, setTransferTarget] = useState<Enrollment | null>(null);
  const [statusDialogState, setStatusDialogState] = useState<{
    isOpen: boolean;
    enrollment: Enrollment | null;
    targetStatus: EnrollmentStatus;
  }>({
    isOpen: false,
    enrollment: null,
    targetStatus: 'completed',
  });

  // Fetch courses and classes for filters and modals
  useEffect(() => {
    Promise.all([
      academicService.getCourses({ status: 'active', limit: 100 }),
      academicService.getClasses({ status: 'active', limit: 100 }),
    ]).then(([courseRes, classRes]) => {
      setCourses(courseRes.courses);
      setClasses(classRes.classes);
    }).catch(() => {});
  }, []);

  // Debounce search
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchTerm);
      setPagination((prev) => ({ ...prev, page: 1 }));
    }, 300);
    return () => clearTimeout(handler);
  }, [searchTerm]);

  const fetchEnrollments = useCallback(async (pageToLoad = pagination.page) => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const data = await enrollmentService.getEnrollments({
        page: pageToLoad,
        limit: 10,
        search: debouncedSearch,
        academicYear: yearFilter || undefined,
        courseId: courseFilter ? Number(courseFilter) : undefined,
        classId: classFilter ? Number(classFilter) : undefined,
        status: statusFilter || undefined,
      });
      setEnrollments(data.enrollments);
      setPagination(data.pagination);
    } catch (err: any) {
      setErrorMessage(err?.message || 'Unable to load student enrollments.');
    } finally {
      setIsLoading(false);
    }
  }, [debouncedSearch, yearFilter, courseFilter, classFilter, statusFilter, pagination.page]);

  useEffect(() => {
    fetchEnrollments(pagination.page);
  }, [debouncedSearch, yearFilter, courseFilter, classFilter, statusFilter, pagination.page]);

  const handleEnrollSubmit = async (formData: CreateEnrollmentInput) => {
    setIsSubmitting(true);
    try {
      await enrollmentService.createEnrollment(formData);
      setIsEnrollModalOpen(false);
      fetchEnrollments(1);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleTransferSubmit = async (formData: TransferEnrollmentInput) => {
    if (!transferTarget) return;
    setIsSubmitting(true);
    try {
      await enrollmentService.transferStudent(transferTarget.id, formData);
      setTransferTarget(null);
      fetchEnrollments(pagination.page);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenStatusDialog = (enrollment: Enrollment, targetStatus: EnrollmentStatus) => {
    setStatusDialogState({
      isOpen: true,
      enrollment,
      targetStatus,
    });
  };

  const handleCloseStatusDialog = () => {
    setStatusDialogState({
      isOpen: false,
      enrollment: null,
      targetStatus: 'completed',
    });
  };

  const handleConfirmStatusChange = async () => {
    if (!statusDialogState.enrollment) return;
    setIsSubmitting(true);
    try {
      await enrollmentService.updateEnrollmentStatus(
        statusDialogState.enrollment.id,
        statusDialogState.targetStatus
      );
      handleCloseStatusDialog();
      fetchEnrollments(pagination.page);
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to update enrollment status.');
      handleCloseStatusDialog();
    } finally {
      setIsSubmitting(false);
    }
  };

  const activeFilterCount = [searchTerm, yearFilter, courseFilter, classFilter, statusFilter].filter(Boolean).length;

  return (
    <AdminLayout title="Enrollments">
      <div className="space-y-5">
        
        {/* Page Header */}
        <PageHeader
          eyebrow="STUDENT ASSIGNMENTS"
          title="Student Class Enrollments"
          description="Assign students to academic classes, manage batch transfers, and maintain student enrollment history."
          icon={UserPlus}
          actions={
            <div className="flex items-center gap-2">
              <button
                onClick={() => fetchEnrollments()}
                className="btn-secondary"
                title="Refresh enrollments"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>
              <button
                onClick={() => setIsEnrollModalOpen(true)}
                className="btn-primary"
              >
                <Plus className="w-4 h-4" />
                <span>Enroll Student</span>
              </button>
            </div>
          }
        />

        {/* Filter Controls Toolbar */}
        <FilterToolbar
          searchValue={searchTerm}
          onSearchChange={setSearchTerm}
          searchPlaceholder="Search enrollments by student name, ID, or class..."
          activeFilterCount={activeFilterCount}
          onClearFilters={() => {
            setSearchTerm('');
            setYearFilter('');
            setCourseFilter('');
            setClassFilter('');
            setStatusFilter('');
          }}
          totalResults={pagination.total}
          filters={
            <>
              <select
                value={courseFilter}
                onChange={(e) => {
                  setCourseFilter(e.target.value ? Number(e.target.value) : '');
                  setPagination((prev) => ({ ...prev, page: 1 }));
                }}
                className="text-xs px-2.5 py-2 bg-white border border-slate-300 rounded-lg text-slate-800 focus:bg-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500"
                aria-label="Filter by course"
              >
                <option value="">All Courses</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.code} - {c.name}
                  </option>
                ))}
              </select>

              <select
                value={classFilter}
                onChange={(e) => {
                  setClassFilter(e.target.value ? Number(e.target.value) : '');
                  setPagination((prev) => ({ ...prev, page: 1 }));
                }}
                className="text-xs px-2.5 py-2 bg-white border border-slate-300 rounded-lg text-slate-800 focus:bg-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500"
                aria-label="Filter by class"
              >
                <option value="">All Classes</option>
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} (Div {c.division})
                  </option>
                ))}
              </select>

              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value as EnrollmentStatus | '');
                  setPagination((prev) => ({ ...prev, page: 1 }));
                }}
                className="text-xs px-2.5 py-2 bg-white border border-slate-300 rounded-lg text-slate-800 focus:bg-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500"
                aria-label="Filter by status"
              >
                <option value="">All Statuses</option>
                <option value="active">Active</option>
                <option value="completed">Completed / Transferred</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </>
          }
        />

        {/* Error Alert */}
        {errorMessage && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
            <button
              onClick={() => fetchEnrollments()}
              className="px-2.5 py-1 bg-rose-100 hover:bg-rose-200 font-bold rounded-lg"
            >
              Retry
            </button>
          </div>
        )}

        {/* Table / Empty State */}
        {isLoading ? (
          <div className="p-16 text-center text-xs text-slate-500 bg-white border border-slate-200 rounded-xl flex items-center justify-center gap-2 shadow-sm">
            <RefreshCw className="w-4 h-4 animate-spin text-teal-600" />
            <span>Loading student enrollments...</span>
          </div>
        ) : enrollments.length === 0 ? (
          <EmptyState
            icon={Inbox}
            title={activeFilterCount > 0 ? 'No matching enrollments' : 'No student enrollments'}
            description="Assign students to academic classes to start tracking attendance, timetables, and marks."
          />
        ) : (
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="sms-table">
                <thead>
                  <tr>
                    <th className="py-3 px-4">Student ID & Name</th>
                    <th className="py-3 px-4">Class & Division</th>
                    <th className="py-3 px-4">Course Program</th>
                    <th className="py-3 px-3 text-center">Year</th>
                    <th className="py-3 px-4">Enrollment Date</th>
                    <th className="py-3 px-3 text-center">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {enrollments.map((enr) => {
                    const isActive = enr.status === 'active';
                    return (
                      <tr key={enr.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-3 px-4 whitespace-nowrap">
                          <span className="font-bold text-slate-900 block text-xs">
                            {enr.student?.fullName || `Student #${enr.student?.id}`}
                          </span>
                          <span className="font-mono text-[10px] text-teal-700">
                            {enr.student?.studentNumber}
                          </span>
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <span className="font-bold text-slate-800 block text-xs">{enr.class?.name}</span>
                          <span className="text-[10px] text-slate-400">Div {enr.class?.division}</span>
                        </td>
                        <td className="py-3 px-4 text-slate-600 whitespace-nowrap text-xs">
                          {enr.course?.name || '—'}
                        </td>
                        <td className="py-3 px-3 text-center font-mono text-slate-500 text-[11px]">
                          {enr.academicYear}
                        </td>
                        <td className="py-3 px-4 text-slate-500 whitespace-nowrap font-mono text-[11px]">
                          {enr.enrollmentDate}
                        </td>
                        <td className="py-3 px-3 text-center whitespace-nowrap">
                          <StatusBadge status={enr.status} size="sm" />
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1">
                            {isActive && (
                              <button
                                onClick={() => setTransferTarget(enr)}
                                className="btn-ghost text-indigo-600 hover:text-indigo-800"
                                title="Transfer to another class"
                                aria-label="Transfer to another class"
                              >
                                <ArrowRightLeft className="w-3.5 h-3.5" />
                              </button>
                            )}

                            {isActive && (
                              <button
                                onClick={() => handleOpenStatusDialog(enr, 'completed')}
                                className="btn-ghost text-emerald-600 hover:text-emerald-800"
                                title="Mark completed"
                                aria-label="Mark completed"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                              </button>
                            )}

                            {isActive && (
                              <button
                                onClick={() => handleOpenStatusDialog(enr, 'cancelled')}
                                className="btn-ghost text-rose-600 hover:text-rose-800"
                                title="Cancel enrollment"
                                aria-label="Cancel enrollment"
                              >
                                <XCircle className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Pagination Footer */}
        {!isLoading && pagination.totalPages > 1 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white border border-slate-200/80 rounded-xl p-3.5 shadow-2xs text-xs text-slate-500">
            <div className="font-mono text-[11px]">
              Page <strong className="text-slate-800">{pagination.page}</strong> of{' '}
              <strong className="text-slate-800">{pagination.totalPages}</strong> ({pagination.total} total enrollments)
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setPagination((prev) => ({ ...prev, page: Math.max(1, prev.page - 1) }))}
                disabled={pagination.page <= 1 || isLoading}
                className="btn-secondary py-1 px-2.5 text-xs"
                title="Previous page"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Prev</span>
              </button>

              <button
                onClick={() => setPagination((prev) => ({ ...prev, page: Math.min(prev.totalPages, prev.page + 1) }))}
                disabled={pagination.page >= pagination.totalPages || isLoading}
                className="btn-secondary py-1 px-2.5 text-xs"
                title="Next page"
              >
                <span>Next</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

      </div>

      {/* Enroll Modal */}
      <EnrollModal
        isOpen={isEnrollModalOpen}
        courses={courses}
        classes={classes}
        onClose={() => setIsEnrollModalOpen(false)}
        onSubmit={handleEnrollSubmit}
        isLoading={isSubmitting}
      />

      {/* Transfer Modal */}
      <TransferModal
        isOpen={Boolean(transferTarget)}
        enrollment={transferTarget}
        courses={courses}
        classes={classes}
        onClose={() => setTransferTarget(null)}
        onSubmit={handleTransferSubmit}
        isLoading={isSubmitting}
      />

      {/* Status Dialog */}
      <EnrollmentStatusDialog
        isOpen={statusDialogState.isOpen}
        studentName={statusDialogState.enrollment?.student.fullName || ''}
        classNameLabel={statusDialogState.enrollment?.class.name || ''}
        targetStatus={statusDialogState.targetStatus}
        onClose={handleCloseStatusDialog}
        onConfirm={handleConfirmStatusChange}
        isLoading={isSubmitting}
      />
    </AdminLayout>
  );
};

export default EnrollmentsPage;
