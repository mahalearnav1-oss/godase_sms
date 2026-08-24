import React, { useState, useEffect, useCallback } from 'react';
import AdminLayout from '../../layouts/AdminLayout';
import PageHeader from '../../components/common/PageHeader';
import FilterToolbar from '../../components/common/FilterToolbar';
import EmptyState from '../../components/common/EmptyState';
import StatusBadge from '../../components/common/StatusBadge';
import DepartmentModal from '../../components/admin/academic/DepartmentModal';
import AcademicStatusDialog from '../../components/admin/academic/AcademicStatusDialog';
import { academicService } from '../../services/academic.service';
import { Department, AcademicStatus, CreateDepartmentInput, UpdateDepartmentInput } from '../../types/academic';
import { Building2, Plus, ChevronLeft, ChevronRight, AlertCircle, RefreshCw, Edit3, Power, Inbox } from 'lucide-react';

export const DepartmentsPage: React.FC = () => {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });

  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<AcademicStatus | ''>('');

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Modal & Dialog state
  const [modalState, setModalState] = useState<{
    isOpen: boolean;
    department: Department | null;
  }>({
    isOpen: false,
    department: null,
  });

  const [dialogState, setDialogState] = useState<{
    isOpen: boolean;
    department: Department | null;
    targetStatus: AcademicStatus;
  }>({
    isOpen: false,
    department: null,
    targetStatus: 'inactive',
  });

  // Debounce search
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchTerm);
      setPagination((prev) => ({ ...prev, page: 1 }));
    }, 300);
    return () => clearTimeout(handler);
  }, [searchTerm]);

  const fetchDepartments = useCallback(async (pageToLoad = pagination.page) => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const data = await academicService.getDepartments({
        page: pageToLoad,
        limit: 10,
        search: debouncedSearch,
        status: statusFilter || undefined,
      });
      setDepartments(data.departments);
      setPagination(data.pagination);
    } catch (err: any) {
      setErrorMessage(err?.message || 'Unable to load departments.');
    } finally {
      setIsLoading(false);
    }
  }, [debouncedSearch, statusFilter, pagination.page]);

  useEffect(() => {
    fetchDepartments(pagination.page);
  }, [debouncedSearch, statusFilter, pagination.page]);

  const handleOpenAddModal = () => setModalState({ isOpen: true, department: null });
  const handleOpenEditModal = (department: Department) => setModalState({ isOpen: true, department });
  const handleCloseModal = () => setModalState({ isOpen: false, department: null });

  const handleFormSubmit = async (formData: CreateDepartmentInput | UpdateDepartmentInput) => {
    setIsSubmitting(true);
    try {
      if (modalState.department) {
        await academicService.updateDepartment(modalState.department.id, formData);
      } else {
        await academicService.createDepartment(formData as CreateDepartmentInput);
      }
      handleCloseModal();
      fetchDepartments(modalState.department ? pagination.page : 1);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenStatusDialog = (dept: Department) => {
    setDialogState({
      isOpen: true,
      department: dept,
      targetStatus: dept.status === 'active' ? 'inactive' : 'active',
    });
  };

  const handleCloseStatusDialog = () => {
    setDialogState({ isOpen: false, department: null, targetStatus: 'inactive' });
  };

  const handleConfirmStatusChange = async () => {
    if (!dialogState.department) return;
    setIsSubmitting(true);
    try {
      await academicService.updateDepartmentStatus(dialogState.department.id, dialogState.targetStatus);
      handleCloseStatusDialog();
      fetchDepartments(pagination.page);
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to update department status.');
      handleCloseStatusDialog();
    } finally {
      setIsSubmitting(false);
    }
  };

  const activeFilterCount = [searchTerm, statusFilter].filter(Boolean).length;

  return (
    <AdminLayout title="Departments">
      <div className="space-y-5">
        
        {/* Page Header */}
        <PageHeader
          eyebrow="ACADEMIC STRUCTURE"
          title="Academic Departments"
          description="Manage institutional academic faculties, schools, divisions, and departmental leadership."
          icon={Building2}
          actions={
            <div className="flex items-center gap-2">
              <button
                onClick={() => fetchDepartments()}
                className="btn-secondary"
                title="Refresh departments"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>
              <button
                onClick={handleOpenAddModal}
                className="btn-primary"
              >
                <Plus className="w-4 h-4" />
                <span>Add Department</span>
              </button>
            </div>
          }
        />

        {/* Filter Controls Toolbar */}
        <FilterToolbar
          searchValue={searchTerm}
          onSearchChange={setSearchTerm}
          searchPlaceholder="Search departments by code or name..."
          activeFilterCount={activeFilterCount}
          onClearFilters={() => {
            setSearchTerm('');
            setStatusFilter('');
          }}
          totalResults={pagination.total}
          filters={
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
              onClick={() => fetchDepartments()}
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
            <span>Loading departments...</span>
          </div>
        ) : departments.length === 0 ? (
          <EmptyState
            icon={Inbox}
            title={activeFilterCount > 0 ? 'No matching departments' : 'No departments registered'}
            description="Create an academic department to begin structuring degree courses and faculty assignments."
          />
        ) : (
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="sms-table">
                <thead>
                  <tr>
                    <th className="py-3 px-4">Code</th>
                    <th className="py-3 px-4">Department Name</th>
                    <th className="py-3 px-4 hidden md:table-cell">Description</th>
                    <th className="py-3 px-3 text-center">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {departments.map((dept) => {
                    const isActive = dept.status === 'active';
                    return (
                      <tr key={dept.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-3 px-4 font-mono font-bold text-teal-700 whitespace-nowrap">
                          {dept.code}
                        </td>
                        <td className="py-3 px-4 font-bold text-slate-900 whitespace-nowrap">
                          {dept.name}
                        </td>
                        <td className="py-3 px-4 text-slate-500 hidden md:table-cell max-w-xs truncate text-[11px]">
                          {dept.description || '—'}
                        </td>
                        <td className="py-3 px-3 text-center whitespace-nowrap">
                          <StatusBadge status={dept.status} size="sm" />
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1">
                            <button
                              onClick={() => handleOpenEditModal(dept)}
                              className="btn-ghost"
                              title="Edit Department"
                              aria-label="Edit Department"
                            >
                              <Edit3 className="w-3.5 h-3.5 text-slate-500 hover:text-amber-600" />
                            </button>
                            <button
                              onClick={() => handleOpenStatusDialog(dept)}
                              className="btn-ghost"
                              title={isActive ? 'Deactivate Department' : 'Activate Department'}
                              aria-label={isActive ? 'Deactivate Department' : 'Activate Department'}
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
              <strong className="text-slate-800">{pagination.totalPages}</strong> ({pagination.total} total departments)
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
      <DepartmentModal
        isOpen={modalState.isOpen}
        department={modalState.department}
        onClose={handleCloseModal}
        onSubmit={handleFormSubmit}
        isLoading={isSubmitting}
      />

      {/* Status Dialog */}
      <AcademicStatusDialog
        isOpen={dialogState.isOpen}
        title="Department"
        itemName={dialogState.department?.name || ''}
        targetStatus={dialogState.targetStatus}
        onClose={handleCloseStatusDialog}
        onConfirm={handleConfirmStatusChange}
        isLoading={isSubmitting}
      />
    </AdminLayout>
  );
};

export default DepartmentsPage;
