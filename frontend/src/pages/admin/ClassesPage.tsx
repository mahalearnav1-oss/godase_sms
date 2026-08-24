import React, { useState, useEffect, useCallback } from 'react';
import AdminLayout from '../../layouts/AdminLayout';
import PageHeader from '../../components/common/PageHeader';
import FilterToolbar from '../../components/common/FilterToolbar';
import EmptyState from '../../components/common/EmptyState';
import StatusBadge from '../../components/common/StatusBadge';
import ClassModal from '../../components/admin/academic/ClassModal';
import AcademicStatusDialog from '../../components/admin/academic/AcademicStatusDialog';
import { academicService } from '../../services/academic.service';
import { ClassEntity, Course, AcademicStatus, CreateClassInput, UpdateClassInput } from '../../types/academic';
import { School, Plus, ChevronLeft, ChevronRight, AlertCircle, RefreshCw, Edit3, Power, Inbox } from 'lucide-react';

export const ClassesPage: React.FC = () => {
  const [classes, setClasses] = useState<ClassEntity[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });

  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [courseFilter, setCourseFilter] = useState<number | ''>('');
  const [yearFilter, setYearFilter] = useState<string>('');
  const [semFilter, setSemFilter] = useState<number | ''>('');
  const [statusFilter, setStatusFilter] = useState<AcademicStatus | ''>('');

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Modal & Dialog state
  const [modalState, setModalState] = useState<{
    isOpen: boolean;
    classEntity: ClassEntity | null;
  }>({
    isOpen: false,
    classEntity: null,
  });

  const [dialogState, setDialogState] = useState<{
    isOpen: boolean;
    classEntity: ClassEntity | null;
    targetStatus: AcademicStatus;
  }>({
    isOpen: false,
    classEntity: null,
    targetStatus: 'inactive',
  });

  // Fetch courses for dropdown
  useEffect(() => {
    academicService.getCourses({ limit: 100 }).then((res) => {
      setCourses(res.courses);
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

  const fetchClasses = useCallback(async (pageToLoad = pagination.page) => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const data = await academicService.getClasses({
        page: pageToLoad,
        limit: 10,
        search: debouncedSearch,
        course_id: courseFilter ? Number(courseFilter) : undefined,
        academic_year: yearFilter || undefined,
        semester: semFilter ? Number(semFilter) : undefined,
        status: statusFilter || undefined,
      });
      setClasses(data.classes);
      setPagination(data.pagination);
    } catch (err: any) {
      setErrorMessage(err?.message || 'Unable to load classes.');
    } finally {
      setIsLoading(false);
    }
  }, [debouncedSearch, courseFilter, yearFilter, semFilter, statusFilter, pagination.page]);

  useEffect(() => {
    fetchClasses(pagination.page);
  }, [debouncedSearch, courseFilter, yearFilter, semFilter, statusFilter, pagination.page]);

  const handleOpenAddModal = () => setModalState({ isOpen: true, classEntity: null });
  const handleOpenEditModal = (classEntity: ClassEntity) => setModalState({ isOpen: true, classEntity });
  const handleCloseModal = () => setModalState({ isOpen: false, classEntity: null });

  const handleFormSubmit = async (formData: CreateClassInput | UpdateClassInput) => {
    setIsSubmitting(true);
    try {
      if (modalState.classEntity) {
        await academicService.updateClass(modalState.classEntity.id, formData);
      } else {
        await academicService.createClass(formData as CreateClassInput);
      }
      handleCloseModal();
      fetchClasses(modalState.classEntity ? pagination.page : 1);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenStatusDialog = (cls: ClassEntity) => {
    setDialogState({
      isOpen: true,
      classEntity: cls,
      targetStatus: cls.status === 'active' ? 'inactive' : 'active',
    });
  };

  const handleCloseStatusDialog = () => {
    setDialogState({ isOpen: false, classEntity: null, targetStatus: 'inactive' });
  };

  const handleConfirmStatusChange = async () => {
    if (!dialogState.classEntity) return;
    setIsSubmitting(true);
    try {
      await academicService.updateClassStatus(dialogState.classEntity.id, dialogState.targetStatus);
      handleCloseStatusDialog();
      fetchClasses(pagination.page);
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to update class status.');
      handleCloseStatusDialog();
    } finally {
      setIsSubmitting(false);
    }
  };

  const activeFilterCount = [searchTerm, courseFilter, yearFilter, semFilter, statusFilter].filter(Boolean).length;

  return (
    <AdminLayout title="Classes">
      <div className="space-y-5">
        
        {/* Page Header */}
        <PageHeader
          eyebrow="ACADEMIC DIVISIONS"
          title="Classes & Divisions"
          description="Manage academic class batches, division assignments, semester periods, and student cohorts."
          icon={School}
          actions={
            <div className="flex items-center gap-2">
              <button
                onClick={() => fetchClasses()}
                className="btn-secondary"
                title="Refresh classes"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>
              <button
                onClick={handleOpenAddModal}
                className="btn-primary"
              >
                <Plus className="w-4 h-4" />
                <span>Add Class</span>
              </button>
            </div>
          }
        />

        {/* Filter Controls Toolbar */}
        <FilterToolbar
          searchValue={searchTerm}
          onSearchChange={setSearchTerm}
          searchPlaceholder="Search classes by name, division, course..."
          activeFilterCount={activeFilterCount}
          onClearFilters={() => {
            setSearchTerm('');
            setCourseFilter('');
            setYearFilter('');
            setSemFilter('');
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
                value={yearFilter}
                onChange={(e) => {
                  setYearFilter(e.target.value);
                  setPagination((prev) => ({ ...prev, page: 1 }));
                }}
                className="text-xs px-2.5 py-2 bg-white border border-slate-300 rounded-lg text-slate-800 focus:bg-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500"
                aria-label="Filter by academic year"
              >
                <option value="">All Years</option>
                <option value="2026-27">2026-27</option>
                <option value="2025-26">2025-26</option>
                <option value="2024-25">2024-25</option>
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
              onClick={() => fetchClasses()}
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
            <span>Loading academic classes...</span>
          </div>
        ) : classes.length === 0 ? (
          <EmptyState
            icon={Inbox}
            title={activeFilterCount > 0 ? 'No matching classes' : 'No classes registered'}
            description="Create academic classes and divisions to start enrolling students and assigning lecture schedules."
          />
        ) : (
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="sms-table">
                <thead>
                  <tr>
                    <th className="py-3 px-4">Class Name</th>
                    <th className="py-3 px-4">Course Program</th>
                    <th className="py-3 px-3 text-center">Division</th>
                    <th className="py-3 px-3 text-center">Semester</th>
                    <th className="py-3 px-3 text-center">Year</th>
                    <th className="py-3 px-3 text-center">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {classes.map((cls) => {
                    const isActive = cls.status === 'active';
                    return (
                      <tr key={cls.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3 px-4 font-bold text-slate-900 whitespace-nowrap">
                          {cls.name}
                        </td>
                        <td className="py-3 px-4 text-slate-600 whitespace-nowrap text-xs">
                          {cls.course_name || `Course #${cls.course_id}`}
                        </td>
                        <td className="py-3 px-3 text-center font-mono font-bold text-indigo-600">
                          {cls.division}
                        </td>
                        <td className="py-3 px-3 text-center font-mono text-slate-700">
                          Sem {cls.semester}
                        </td>
                        <td className="py-3 px-3 text-center font-mono text-slate-500 text-[11px]">
                          {cls.academic_year}
                        </td>
                        <td className="py-3 px-3 text-center whitespace-nowrap">
                          <StatusBadge status={cls.status} size="sm" />
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1">
                            <button
                              onClick={() => handleOpenEditModal(cls)}
                              className="btn-ghost"
                              title="Edit Class"
                              aria-label="Edit Class"
                            >
                              <Edit3 className="w-3.5 h-3.5 text-slate-500 hover:text-amber-600" />
                            </button>
                            <button
                              onClick={() => handleOpenStatusDialog(cls)}
                              className="btn-ghost"
                              title={isActive ? 'Deactivate Class' : 'Activate Class'}
                              aria-label={isActive ? 'Deactivate Class' : 'Activate Class'}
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
              <strong className="text-slate-800">{pagination.totalPages}</strong> ({pagination.total} total classes)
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
      <ClassModal
        isOpen={modalState.isOpen}
        classEntity={modalState.classEntity}
        courses={courses}
        onClose={handleCloseModal}
        onSubmit={handleFormSubmit}
        isLoading={isSubmitting}
      />

      {/* Status Dialog */}
      <AcademicStatusDialog
        isOpen={dialogState.isOpen}
        title="Class"
        itemName={dialogState.classEntity?.name || ''}
        targetStatus={dialogState.targetStatus}
        onClose={handleCloseStatusDialog}
        onConfirm={handleConfirmStatusChange}
        isLoading={isSubmitting}
      />
    </AdminLayout>
  );
};

export default ClassesPage;
