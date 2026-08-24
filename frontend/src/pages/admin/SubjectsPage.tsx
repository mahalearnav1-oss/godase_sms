import React, { useState, useEffect, useCallback } from 'react';
import AdminLayout from '../../layouts/AdminLayout';
import PageHeader from '../../components/common/PageHeader';
import FilterToolbar from '../../components/common/FilterToolbar';
import EmptyState from '../../components/common/EmptyState';
import StatusBadge from '../../components/common/StatusBadge';
import SubjectModal from '../../components/admin/academic/SubjectModal';
import AcademicStatusDialog from '../../components/admin/academic/AcademicStatusDialog';
import { academicService } from '../../services/academic.service';
import { Subject, SubjectType, AcademicStatus, CreateSubjectInput, UpdateSubjectInput } from '../../types/academic';
import { FileText, Plus, ChevronLeft, ChevronRight, AlertCircle, RefreshCw, Edit3, Power, Inbox } from 'lucide-react';

export const SubjectsPage: React.FC = () => {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });

  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<SubjectType | ''>('');
  const [statusFilter, setStatusFilter] = useState<AcademicStatus | ''>('');

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Modal & Dialog state
  const [modalState, setModalState] = useState<{
    isOpen: boolean;
    subject: Subject | null;
  }>({
    isOpen: false,
    subject: null,
  });

  const [dialogState, setDialogState] = useState<{
    isOpen: boolean;
    subject: Subject | null;
    targetStatus: AcademicStatus;
  }>({
    isOpen: false,
    subject: null,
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

  const fetchSubjects = useCallback(async (pageToLoad = pagination.page) => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const data = await academicService.getSubjects({
        page: pageToLoad,
        limit: 10,
        search: debouncedSearch,
        subject_type: typeFilter || undefined,
        status: statusFilter || undefined,
      });
      setSubjects(data.subjects);
      setPagination(data.pagination);
    } catch (err: any) {
      setErrorMessage(err?.message || 'Unable to load subjects.');
    } finally {
      setIsLoading(false);
    }
  }, [debouncedSearch, typeFilter, statusFilter, pagination.page]);

  useEffect(() => {
    fetchSubjects(pagination.page);
  }, [debouncedSearch, typeFilter, statusFilter, pagination.page]);

  const handleOpenAddModal = () => setModalState({ isOpen: true, subject: null });
  const handleOpenEditModal = (subject: Subject) => setModalState({ isOpen: true, subject });
  const handleCloseModal = () => setModalState({ isOpen: false, subject: null });

  const handleFormSubmit = async (formData: CreateSubjectInput | UpdateSubjectInput) => {
    setIsSubmitting(true);
    try {
      if (modalState.subject) {
        await academicService.updateSubject(modalState.subject.id, formData);
      } else {
        await academicService.createSubject(formData as CreateSubjectInput);
      }
      handleCloseModal();
      fetchSubjects(modalState.subject ? pagination.page : 1);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenStatusDialog = (sub: Subject) => {
    setDialogState({
      isOpen: true,
      subject: sub,
      targetStatus: sub.status === 'active' ? 'inactive' : 'active',
    });
  };

  const handleCloseStatusDialog = () => {
    setDialogState({ isOpen: false, subject: null, targetStatus: 'inactive' });
  };

  const handleConfirmStatusChange = async () => {
    if (!dialogState.subject) return;
    setIsSubmitting(true);
    try {
      await academicService.updateSubjectStatus(dialogState.subject.id, dialogState.targetStatus);
      handleCloseStatusDialog();
      fetchSubjects(pagination.page);
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to update subject status.');
      handleCloseStatusDialog();
    } finally {
      setIsSubmitting(false);
    }
  };

  const activeFilterCount = [searchTerm, typeFilter, statusFilter].filter(Boolean).length;

  return (
    <AdminLayout title="Subjects">
      <div className="space-y-5">
        
        {/* Page Header */}
        <PageHeader
          eyebrow="COURSE INVENTORY"
          title="Curriculum Subjects"
          description="Manage academic theory and laboratory modules, credit weights, and course mappings."
          icon={FileText}
          actions={
            <div className="flex items-center gap-2">
              <button
                onClick={() => fetchSubjects()}
                className="btn-secondary"
                title="Refresh subjects"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>
              <button
                onClick={handleOpenAddModal}
                className="btn-primary"
              >
                <Plus className="w-4 h-4" />
                <span>Add Subject</span>
              </button>
            </div>
          }
        />

        {/* Filter Controls Toolbar */}
        <FilterToolbar
          searchValue={searchTerm}
          onSearchChange={setSearchTerm}
          searchPlaceholder="Search subjects by code or title..."
          activeFilterCount={activeFilterCount}
          onClearFilters={() => {
            setSearchTerm('');
            setTypeFilter('');
            setStatusFilter('');
          }}
          totalResults={pagination.total}
          filters={
            <>
              <select
                value={typeFilter}
                onChange={(e) => {
                  setTypeFilter(e.target.value as SubjectType | '');
                  setPagination((prev) => ({ ...prev, page: 1 }));
                }}
                className="text-xs px-2.5 py-2 bg-white border border-slate-300 rounded-lg text-slate-800 focus:bg-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500"
                aria-label="Filter by subject type"
              >
                <option value="">All Types</option>
                <option value="theory">Theory</option>
                <option value="practical">Practical / Lab</option>
                <option value="elective">Elective</option>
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
              onClick={() => fetchSubjects()}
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
            <span>Loading academic subjects...</span>
          </div>
        ) : subjects.length === 0 ? (
          <EmptyState
            icon={Inbox}
            title={activeFilterCount > 0 ? 'No matching subjects' : 'No subjects registered'}
            description="Create subject modules to assign faculty teachers and manage examination marks."
          />
        ) : (
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="sms-table">
                <thead>
                  <tr>
                    <th className="py-3 px-4">Code</th>
                    <th className="py-3 px-4">Subject Title</th>
                    <th className="py-3 px-4">Type</th>
                    <th className="py-3 px-3 text-center">Credits</th>
                    <th className="py-3 px-3 text-center">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {subjects.map((sub) => {
                    const isActive = sub.status === 'active';
                    return (
                      <tr key={sub.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-3 px-4 font-mono font-bold text-teal-700 whitespace-nowrap">
                          {sub.code}
                        </td>
                        <td className="py-3 px-4 font-bold text-slate-900 whitespace-nowrap">
                          {sub.name}
                        </td>
                        <td className="py-3 px-4 capitalize text-slate-600 whitespace-nowrap text-xs">
                          {sub.subject_type}
                        </td>
                        <td className="py-3 px-3 text-center font-mono font-bold text-slate-800">
                          {sub.credits}
                        </td>
                        <td className="py-3 px-3 text-center whitespace-nowrap">
                          <StatusBadge status={sub.status} size="sm" />
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1">
                            <button
                              onClick={() => handleOpenEditModal(sub)}
                              className="btn-ghost"
                              title="Edit Subject"
                              aria-label="Edit Subject"
                            >
                              <Edit3 className="w-3.5 h-3.5 text-slate-500 hover:text-amber-600" />
                            </button>
                            <button
                              onClick={() => handleOpenStatusDialog(sub)}
                              className="btn-ghost"
                              title={isActive ? 'Deactivate Subject' : 'Activate Subject'}
                              aria-label={isActive ? 'Deactivate Subject' : 'Activate Subject'}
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
              <strong className="text-slate-800">{pagination.totalPages}</strong> ({pagination.total} total subjects)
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
      <SubjectModal
        isOpen={modalState.isOpen}
        subject={modalState.subject}
        onClose={handleCloseModal}
        onSubmit={handleFormSubmit}
        isLoading={isSubmitting}
      />

      {/* Status Dialog */}
      <AcademicStatusDialog
        isOpen={dialogState.isOpen}
        title="Subject"
        itemName={dialogState.subject?.name || ''}
        targetStatus={dialogState.targetStatus}
        onClose={handleCloseStatusDialog}
        onConfirm={handleConfirmStatusChange}
        isLoading={isSubmitting}
      />
    </AdminLayout>
  );
};

export default SubjectsPage;
