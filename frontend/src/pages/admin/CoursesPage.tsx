import React, { useState, useEffect, useCallback } from 'react';
import AdminLayout from '../../layouts/AdminLayout';
import PageHeader from '../../components/common/PageHeader';
import FilterToolbar from '../../components/common/FilterToolbar';
import EmptyState from '../../components/common/EmptyState';
import StatusBadge from '../../components/common/StatusBadge';
import CourseModal from '../../components/admin/academic/CourseModal';
import AcademicStatusDialog from '../../components/admin/academic/AcademicStatusDialog';
import { academicService } from '../../services/academic.service';
import { Course, Department, AcademicStatus, CreateCourseInput, UpdateCourseInput } from '../../types/academic';
import { BookOpen, Plus, ChevronLeft, ChevronRight, AlertCircle, RefreshCw, Edit3, Power, Inbox } from 'lucide-react';

export const CoursesPage: React.FC = () => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });

  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState<number | ''>('');
  const [statusFilter, setStatusFilter] = useState<AcademicStatus | ''>('');

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Modal & Dialog state
  const [modalState, setModalState] = useState<{
    isOpen: boolean;
    course: Course | null;
  }>({
    isOpen: false,
    course: null,
  });

  const [dialogState, setDialogState] = useState<{
    isOpen: boolean;
    course: Course | null;
    targetStatus: AcademicStatus;
  }>({
    isOpen: false,
    course: null,
    targetStatus: 'inactive',
  });

  // Fetch departments for dropdown
  useEffect(() => {
    academicService.getDepartments({ limit: 100 }).then((res) => {
      setDepartments(res.departments);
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

  const fetchCourses = useCallback(async (pageToLoad = pagination.page) => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const data = await academicService.getCourses({
        page: pageToLoad,
        limit: 10,
        search: debouncedSearch,
        department_id: deptFilter ? Number(deptFilter) : undefined,
        status: statusFilter || undefined,
      });
      setCourses(data.courses);
      setPagination(data.pagination);
    } catch (err: any) {
      setErrorMessage(err?.message || 'Unable to load courses.');
    } finally {
      setIsLoading(false);
    }
  }, [debouncedSearch, deptFilter, statusFilter, pagination.page]);

  useEffect(() => {
    fetchCourses(pagination.page);
  }, [debouncedSearch, deptFilter, statusFilter, pagination.page]);

  const handleOpenAddModal = () => setModalState({ isOpen: true, course: null });
  const handleOpenEditModal = (course: Course) => setModalState({ isOpen: true, course });
  const handleCloseModal = () => setModalState({ isOpen: false, course: null });

  const handleFormSubmit = async (formData: CreateCourseInput | UpdateCourseInput) => {
    setIsSubmitting(true);
    try {
      if (modalState.course) {
        await academicService.updateCourse(modalState.course.id, formData);
      } else {
        await academicService.createCourse(formData as CreateCourseInput);
      }
      handleCloseModal();
      fetchCourses(modalState.course ? pagination.page : 1);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenStatusDialog = (course: Course) => {
    setDialogState({
      isOpen: true,
      course,
      targetStatus: course.status === 'active' ? 'inactive' : 'active',
    });
  };

  const handleCloseStatusDialog = () => {
    setDialogState({ isOpen: false, course: null, targetStatus: 'inactive' });
  };

  const handleConfirmStatusChange = async () => {
    if (!dialogState.course) return;
    setIsSubmitting(true);
    try {
      await academicService.updateCourseStatus(dialogState.course.id, dialogState.targetStatus);
      handleCloseStatusDialog();
      fetchCourses(pagination.page);
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to update course status.');
      handleCloseStatusDialog();
    } finally {
      setIsSubmitting(false);
    }
  };

  const activeFilterCount = [searchTerm, deptFilter, statusFilter].filter(Boolean).length;

  return (
    <AdminLayout title="Courses">
      <div className="space-y-5">
        
        {/* Page Header */}
        <PageHeader
          eyebrow="ACADEMIC CURRICULA"
          title="Degree & Diploma Courses"
          description="Define undergraduate and postgraduate degree programs, duration, semesters, and departmental ties."
          icon={BookOpen}
          actions={
            <div className="flex items-center gap-2">
              <button
                onClick={() => fetchCourses()}
                className="btn-secondary"
                title="Refresh courses"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>
              <button
                onClick={handleOpenAddModal}
                className="btn-primary"
              >
                <Plus className="w-4 h-4" />
                <span>Add Course</span>
              </button>
            </div>
          }
        />

        {/* Filter Controls Toolbar */}
        <FilterToolbar
          searchValue={searchTerm}
          onSearchChange={setSearchTerm}
          searchPlaceholder="Search courses by code or program name..."
          activeFilterCount={activeFilterCount}
          onClearFilters={() => {
            setSearchTerm('');
            setDeptFilter('');
            setStatusFilter('');
          }}
          totalResults={pagination.total}
          filters={
            <>
              <select
                value={deptFilter}
                onChange={(e) => {
                  setDeptFilter(e.target.value ? Number(e.target.value) : '');
                  setPagination((prev) => ({ ...prev, page: 1 }));
                }}
                className="text-xs px-2.5 py-2 bg-white border border-slate-300 rounded-lg text-slate-800 focus:bg-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500"
                aria-label="Filter by department"
              >
                <option value="">All Departments</option>
                {departments.map((dept) => (
                  <option key={dept.id} value={dept.id}>
                    {dept.code} - {dept.name}
                  </option>
                ))}
              </select>

              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value as AcademicStatus | '');
                  setPagination((prev) => ({ ...prev, page: 1 }));
                }}
                className="text-xs px-2.5 py-2 bg-white border border-slate-300 rounded-lg text-slate-800 focus:bg-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500"
                aria-label="Filter by status"
              >
                <option value="">All Statuses</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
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
              onClick={() => fetchCourses()}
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
            <span>Loading academic courses...</span>
          </div>
        ) : courses.length === 0 ? (
          <EmptyState
            icon={Inbox}
            title={activeFilterCount > 0 ? 'No matching courses' : 'No courses registered'}
            description="Create degree or diploma courses to structure class sections, divisions, and subjects."
          />
        ) : (
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="sms-table">
                <thead>
                  <tr>
                    <th className="py-3 px-4">Code</th>
                    <th className="py-3 px-4">Course Program</th>
                    <th className="py-3 px-4">Department</th>
                    <th className="py-3 px-3 text-center">Duration</th>
                    <th className="py-3 px-3 text-center">Semesters</th>
                    <th className="py-3 px-3 text-center">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {courses.map((course) => {
                    const isActive = course.status === 'active';
                    return (
                      <tr key={course.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-3 px-4 font-mono font-bold text-teal-700 whitespace-nowrap">
                          {course.code}
                        </td>
                        <td className="py-3 px-4 font-bold text-slate-900 whitespace-nowrap">
                          {course.name}
                        </td>
                        <td className="py-3 px-4 text-slate-600 whitespace-nowrap text-xs">
                          {course.department_name || `Dept #${course.department_id}`}
                        </td>
                        <td className="py-3 px-3 text-center font-mono text-slate-700">
                          {course.duration_years} yr{course.duration_years > 1 ? 's' : ''}
                        </td>
                        <td className="py-3 px-3 text-center font-mono text-slate-700">
                          {course.duration_years * 2}
                        </td>
                        <td className="py-3 px-3 text-center whitespace-nowrap">
                          <StatusBadge status={course.status} size="sm" />
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1">
                            <button
                              onClick={() => handleOpenEditModal(course)}
                              className="btn-ghost"
                              title="Edit Course"
                              aria-label="Edit Course"
                            >
                              <Edit3 className="w-3.5 h-3.5 text-slate-500 hover:text-amber-600" />
                            </button>
                            <button
                              onClick={() => handleOpenStatusDialog(course)}
                              className="btn-ghost"
                              title={isActive ? 'Deactivate Course' : 'Activate Course'}
                              aria-label={isActive ? 'Deactivate Course' : 'Activate Course'}
                            >
                              <Power className={`w-3.5 h-3.5 ${isActive ? 'text-slate-500 hover:text-rose-600' : 'text-slate-500 hover:text-emerald-600'}`} />
                            </button>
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
              <strong className="text-slate-800">{pagination.totalPages}</strong> ({pagination.total} total courses)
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

      {/* Modal */}
      <CourseModal
        isOpen={modalState.isOpen}
        course={modalState.course}
        departments={departments}
        onClose={handleCloseModal}
        onSubmit={handleFormSubmit}
        isLoading={isSubmitting}
      />

      {/* Status Dialog */}
      <AcademicStatusDialog
        isOpen={dialogState.isOpen}
        title="Course"
        itemName={dialogState.course?.name || ''}
        targetStatus={dialogState.targetStatus}
        onClose={handleCloseStatusDialog}
        onConfirm={handleConfirmStatusChange}
        isLoading={isSubmitting}
      />
    </AdminLayout>
  );
};

export default CoursesPage;
