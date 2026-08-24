import React, { useState, useEffect, useCallback } from 'react';
import AdminLayout from '../../layouts/AdminLayout';
import PageHeader from '../../components/common/PageHeader';
import FilterToolbar from '../../components/common/FilterToolbar';
import StudentTable from '../../components/admin/StudentTable';
import StudentModal from '../../components/admin/StudentModal';
import StudentStatusDialog from '../../components/admin/StudentStatusDialog';
import { studentService } from '../../services/student.service';
import { Student, StudentStatus, CreateStudentInput, UpdateStudentInput } from '../../types/student';
import { Users, UserPlus, ChevronLeft, ChevronRight, AlertCircle, RefreshCw } from 'lucide-react';

export const StudentsPage: React.FC = () => {
  const [students, setStudents] = useState<Student[]>([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });

  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StudentStatus | ''>('');
  const [pageSize, setPageSize] = useState<number>(10);

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Modal & Dialog state
  const [modalState, setModalState] = useState<{
    isOpen: boolean;
    student: Student | null;
  }>({
    isOpen: false,
    student: null,
  });

  const [dialogState, setDialogState] = useState<{
    isOpen: boolean;
    student: Student | null;
    targetStatus: 'active' | 'inactive';
  }>({
    isOpen: false,
    student: null,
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

  // Fetch student data from API
  const fetchStudents = useCallback(async (pageToLoad = pagination.page) => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const data = await studentService.getStudents({
        page: pageToLoad,
        limit: pageSize,
        search: debouncedSearch,
        status: statusFilter || undefined,
        sortBy: 'id',
        sortOrder: 'DESC',
      });
      setStudents(data.students);
      setPagination(data.pagination);
    } catch (err: any) {
      setErrorMessage(err?.message || 'Unable to load students. Try again.');
    } finally {
      setIsLoading(false);
    }
  }, [debouncedSearch, statusFilter, pageSize, pagination.page]);

  useEffect(() => {
    fetchStudents(pagination.page);
  }, [debouncedSearch, statusFilter, pageSize, pagination.page]);

  // Handlers for Add/Edit
  const handleOpenAddModal = () => {
    setModalState({ isOpen: true, student: null });
  };

  const handleOpenEditModal = (student: Student) => {
    setModalState({ isOpen: true, student });
  };

  const handleCloseModal = () => {
    setModalState({ isOpen: false, student: null });
  };

  const handleFormSubmit = async (formData: CreateStudentInput | UpdateStudentInput) => {
    setIsSubmitting(true);
    try {
      if (modalState.student) {
        await studentService.updateStudent(modalState.student.id, formData as UpdateStudentInput);
      } else {
        await studentService.createStudent(formData as CreateStudentInput);
      }
      handleCloseModal();
      fetchStudents(1);
    } catch (err: any) {
      throw err;
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handlers for Status Change
  const handleOpenStatusDialog = (student: Student) => {
    const nextStatus = student.status === 'active' ? 'inactive' : 'active';
    setDialogState({
      isOpen: true,
      student,
      targetStatus: nextStatus,
    });
  };

  const handleCloseDialog = () => {
    setDialogState({
      isOpen: false,
      student: null,
      targetStatus: 'inactive',
    });
  };

  const handleConfirmStatusChange = async () => {
    if (!dialogState.student) return;
    setIsSubmitting(true);
    try {
      await studentService.updateStudentStatus(
        dialogState.student.id,
        dialogState.targetStatus
      );
      handleCloseDialog();
      fetchStudents(pagination.page);
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to update student status.');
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
    <AdminLayout title="Students">
      <div className="space-y-5">
        
        {/* Page Header */}
        <PageHeader
          eyebrow="PEOPLE & ENROLLMENT"
          title="Student Directory"
          description="Manage institutional student profiles, academic enrollments, attendance standing, and student access."
          icon={Users}
          actions={
            <div className="flex items-center gap-2">
              <button
                onClick={() => fetchStudents()}
                className="btn-secondary"
                title="Refresh student records"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>
              <button
                onClick={handleOpenAddModal}
                className="btn-primary"
              >
                <UserPlus className="w-4 h-4" />
                <span>Register Student</span>
              </button>
            </div>
          }
        />

        {/* Filter Controls Toolbar */}
        <FilterToolbar
          searchValue={searchTerm}
          onSearchChange={setSearchTerm}
          searchPlaceholder="Search by student ID, full name, email, phone..."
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
                  setStatusFilter(e.target.value as StudentStatus | '');
                  setPagination((prev) => ({ ...prev, page: 1 }));
                }}
                className="text-xs px-2.5 py-2 bg-white border border-slate-300 rounded-lg text-slate-800 focus:bg-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500"
                aria-label="Filter by enrollment status"
              >
                <option value="">All Statuses</option>
                <option value="active">Active Enrolled</option>
                <option value="inactive">Inactive / Suspended</option>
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
              onClick={() => fetchStudents()}
              className="px-2.5 py-1 bg-rose-100 hover:bg-rose-200 font-bold rounded-lg"
            >
              Retry
            </button>
          </div>
        )}

        {/* Student Table */}
        <StudentTable
          students={students}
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
              <strong className="text-slate-800">{pagination.totalPages}</strong> ({pagination.total} total students)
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

      {/* Add / Edit Student Modal */}
      <StudentModal
        isOpen={modalState.isOpen}
        student={modalState.student}
        onClose={handleCloseModal}
        onSubmit={handleFormSubmit}
        isLoading={isSubmitting}
      />

      {/* Status Confirmation Dialog */}
      <StudentStatusDialog
        isOpen={dialogState.isOpen}
        student={dialogState.student}
        targetStatus={dialogState.targetStatus}
        onClose={handleCloseDialog}
        onConfirm={handleConfirmStatusChange}
        isLoading={isSubmitting}
      />
    </AdminLayout>
  );
};

export default StudentsPage;
