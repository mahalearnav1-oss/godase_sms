import React, { useState, useEffect, useCallback } from 'react';
import AdminLayout from '../../layouts/AdminLayout';
import PageHeader from '../../components/common/PageHeader';
import FilterToolbar from '../../components/common/FilterToolbar';
import TeacherTable from '../../components/admin/TeacherTable';
import TeacherModal from '../../components/admin/TeacherModal';
import TeacherStatusDialog from '../../components/admin/TeacherStatusDialog';
import { teacherService } from '../../services/teacher.service';
import { Teacher, TeacherStatus, CreateTeacherInput, UpdateTeacherInput } from '../../types/teacher';
import { UserCheck, UserPlus, ChevronLeft, ChevronRight, AlertCircle, RefreshCw } from 'lucide-react';

export const TeachersPage: React.FC = () => {
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });

  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<TeacherStatus | ''>('');
  const [pageSize, setPageSize] = useState<number>(10);

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Modal & Dialog state
  const [modalState, setModalState] = useState<{
    isOpen: boolean;
    teacher: Teacher | null;
  }>({
    isOpen: false,
    teacher: null,
  });

  const [dialogState, setDialogState] = useState<{
    isOpen: boolean;
    teacher: Teacher | null;
    targetStatus: 'active' | 'inactive';
  }>({
    isOpen: false,
    teacher: null,
    targetStatus: 'inactive',
  });

  // Debounce search input
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchTerm);
      setPagination((prev) => ({ ...prev, page: 1 }));
    }, 300);
    return () => clearTimeout(handler);
  }, [searchTerm]);

  // Fetch teacher data from API
  const fetchTeachers = useCallback(async (pageToLoad = pagination.page) => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const data = await teacherService.getTeachers({
        page: pageToLoad,
        limit: pageSize,
        search: debouncedSearch,
        status: statusFilter || undefined,
        sortBy: 'id',
        sortOrder: 'DESC',
      });
      setTeachers(data.teachers);
      setPagination(data.pagination);
    } catch (err: any) {
      setErrorMessage(err?.message || 'Unable to load faculty. Try again.');
    } finally {
      setIsLoading(false);
    }
  }, [debouncedSearch, statusFilter, pageSize, pagination.page]);

  useEffect(() => {
    fetchTeachers(pagination.page);
  }, [debouncedSearch, statusFilter, pageSize, pagination.page]);

  // Handlers for Add/Edit
  const handleOpenAddModal = () => {
    setModalState({ isOpen: true, teacher: null });
  };

  const handleOpenEditModal = (teacher: Teacher) => {
    setModalState({ isOpen: true, teacher });
  };

  const handleCloseModal = () => {
    setModalState({ isOpen: false, teacher: null });
  };

  const handleFormSubmit = async (formData: CreateTeacherInput | UpdateTeacherInput) => {
    setIsSubmitting(true);
    try {
      if (modalState.teacher) {
        await teacherService.updateTeacher(modalState.teacher.id, formData as UpdateTeacherInput);
      } else {
        await teacherService.createTeacher(formData as CreateTeacherInput);
      }
      handleCloseModal();
      fetchTeachers(1);
    } catch (err: any) {
      throw err;
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handlers for Status Change
  const handleOpenStatusDialog = (teacher: Teacher) => {
    const nextStatus = teacher.status === 'active' ? 'inactive' : 'active';
    setDialogState({
      isOpen: true,
      teacher,
      targetStatus: nextStatus,
    });
  };

  const handleCloseDialog = () => {
    setDialogState({
      isOpen: false,
      teacher: null,
      targetStatus: 'inactive',
    });
  };

  const handleConfirmStatusChange = async () => {
    if (!dialogState.teacher) return;
    setIsSubmitting(true);
    try {
      await teacherService.updateTeacherStatus(
        dialogState.teacher.id,
        dialogState.targetStatus
      );
      handleCloseDialog();
      fetchTeachers(pagination.page);
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to update faculty status.');
      handleCloseDialog();
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePageChange = (newPage: number) => {
    if (newPage < 1 || newPage > pagination.totalPages) return;
    setPagination((prev) => ({ ...prev, page: newPage }));
  };

  const activeFilterCount = [searchTerm, statusFilter].filter(Boolean).length;

  return (
    <AdminLayout title="Faculty">
      <div className="space-y-5">
        
        {/* Page Header */}
        <PageHeader
          eyebrow="FACULTY & INSTRUCTION"
          title="Faculty & Teacher Directory"
          description="Manage institutional teaching faculty, departmental affiliations, qualifications, and course assignments."
          icon={UserCheck}
          actions={
            <div className="flex items-center gap-2">
              <button
                onClick={() => fetchTeachers()}
                className="btn-secondary"
                title="Refresh faculty records"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>
              <button
                onClick={handleOpenAddModal}
                className="btn-primary"
              >
                <UserPlus className="w-4 h-4" />
                <span>Add Teacher</span>
              </button>
            </div>
          }
        />

        {/* Filter Controls Toolbar */}
        <FilterToolbar
          searchValue={searchTerm}
          onSearchChange={setSearchTerm}
          searchPlaceholder="Search by employee ID, name, specialization, email..."
          activeFilterCount={activeFilterCount}
          onClearFilters={() => {
            setSearchTerm('');
            setStatusFilter('');
          }}
          totalResults={pagination.total}
          filters={
            <>
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value as TeacherStatus | '');
                  setPagination((prev) => ({ ...prev, page: 1 }));
                }}
                className="text-xs px-2.5 py-2 bg-white border border-slate-300 rounded-lg text-slate-800 focus:bg-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500"
                aria-label="Filter by faculty status"
              >
                <option value="">All Statuses</option>
                <option value="active">Active Faculty</option>
                <option value="inactive">Inactive / On Leave</option>
              </select>

              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setPagination((prev) => ({ ...prev, page: 1 }));
                }}
                className="text-xs px-2.5 py-2 bg-white border border-slate-300 rounded-lg text-slate-800 focus:bg-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500"
                aria-label="Rows per page"
              >
                <option value={10}>10 per page</option>
                <option value={25}>25 per page</option>
                <option value={50}>50 per page</option>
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
              onClick={() => fetchTeachers()}
              className="px-2.5 py-1 bg-rose-100 hover:bg-rose-200 font-bold rounded-lg"
            >
              Retry
            </button>
          </div>
        )}

        {/* Teacher Table */}
        <TeacherTable
          teachers={teachers}
          isLoading={isLoading}
          onEdit={handleOpenEditModal}
          onToggleStatus={handleOpenStatusDialog}
          isSearchActive={Boolean(searchTerm || statusFilter)}
        />

        {/* Pagination Toolbar */}
        {!isLoading && pagination.totalPages > 1 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white border border-slate-200/80 rounded-xl p-3.5 shadow-2xs text-xs text-slate-500">
            <div className="font-mono text-[11px]">
              Page <strong className="text-slate-800">{pagination.page}</strong> of{' '}
              <strong className="text-slate-800">{pagination.totalPages}</strong> ({pagination.total} total faculty)
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={() => handlePageChange(pagination.page - 1)}
                disabled={pagination.page <= 1}
                className="btn-secondary py-1 px-2.5 text-xs"
                title="Previous page"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Prev</span>
              </button>

              <button
                onClick={() => handlePageChange(pagination.page + 1)}
                disabled={pagination.page >= pagination.totalPages}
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

      {/* Add / Edit Teacher Modal */}
      <TeacherModal
        isOpen={modalState.isOpen}
        teacher={modalState.teacher}
        onClose={handleCloseModal}
        onSubmit={handleFormSubmit}
        isLoading={isSubmitting}
      />

      {/* Status Confirmation Dialog */}
      <TeacherStatusDialog
        isOpen={dialogState.isOpen}
        teacher={dialogState.teacher}
        targetStatus={dialogState.targetStatus}
        onClose={handleCloseDialog}
        onConfirm={handleConfirmStatusChange}
        isLoading={isSubmitting}
      />
    </AdminLayout>
  );
};

export default TeachersPage;
