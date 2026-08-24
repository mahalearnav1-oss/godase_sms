import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminLayout from '../../layouts/AdminLayout';
import PageHeader from '../../components/common/PageHeader';
import FilterToolbar from '../../components/common/FilterToolbar';
import EmptyState from '../../components/common/EmptyState';
import StatusBadge from '../../components/common/StatusBadge';
import CreateExamModal from '../../components/admin/exams/CreateExamModal';
import PublishExamDialog from '../../components/admin/exams/PublishExamDialog';
import { examService } from '../../services/exam.service';
import { academicService } from '../../services/academic.service';
import { Exam, ExamType, ExamStatus, CreateExamInput } from '../../types/exam';
import { ClassEntity } from '../../types/academic';
import {
  Award,
  Plus,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  RefreshCw,
  ExternalLink,
  Inbox,
  PenTool,
} from 'lucide-react';

export const ExamsPage: React.FC = () => {
  const navigate = useNavigate();

  const [exams, setExams] = useState<Exam[]>([]);
  const [classes, setClasses] = useState<ClassEntity[]>([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedClassId, setSelectedClassId] = useState<number | ''>('');
  const [selectedType, setSelectedType] = useState<ExamType | ''>('');
  const [selectedStatus, setSelectedStatus] = useState<ExamStatus | ''>('');

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Modals state
  const [isCreateModalOpen, setIsCreateModalOpen] = useState<boolean>(false);
  const [publishTarget, setPublishTarget] = useState<Exam | null>(null);
  const targetStatus: ExamStatus = 'published';

  // Load Classes
  useEffect(() => {
    academicService
      .getClasses({ status: 'active', limit: 100 })
      .then((res) => setClasses(res.classes))
      .catch(() => {});
  }, []);

  // Fetch Exams
  const fetchExams = useCallback(
    async (pageToLoad = pagination.page) => {
      setIsLoading(true);
      setErrorMessage(null);
      try {
        const data = await examService.getExams({
          page: pageToLoad,
          limit: 10,
          classId: selectedClassId ? Number(selectedClassId) : undefined,
          examType: selectedType || undefined,
          status: selectedStatus || undefined,
          search: searchTerm.trim() || undefined,
        });

        setExams(data.exams);
        setPagination(data.pagination);
      } catch (err: any) {
        setErrorMessage(err?.message || 'Failed to retrieve examinations');
      } finally {
        setIsLoading(false);
      }
    },
    [selectedClassId, selectedType, selectedStatus, searchTerm, pagination.page]
  );

  useEffect(() => {
    fetchExams(pagination.page);
  }, [fetchExams, pagination.page]);

  const handleCreateSubmit = async (data: CreateExamInput) => {
    setIsSubmitting(true);
    try {
      await examService.createExam(data);
      setIsCreateModalOpen(false);
      fetchExams(1);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePublishConfirm = async () => {
    if (!publishTarget) return;
    setIsSubmitting(true);
    try {
      await examService.updateExamStatus(publishTarget.id, { status: targetStatus });
      setPublishTarget(null);
      fetchExams(pagination.page);
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to update examination status');
    } finally {
      setIsSubmitting(false);
    }
  };

  const activeFilterCount = [searchTerm, selectedClassId, selectedType, selectedStatus].filter(Boolean).length;

  return (
    <AdminLayout title="Examinations">
      <div className="space-y-5">
        
        {/* Page Header */}
        <PageHeader
          eyebrow="EVALUATION & GRADING"
          title="Examinations & Terms"
          description="Schedule institutional examinations, configure subjects, record student marks, and publish official grades."
          icon={Award}
          actions={
            <div className="flex items-center gap-2">
              <button
                onClick={() => fetchExams()}
                className="btn-secondary"
                title="Refresh examinations"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>
              <button
                onClick={() => setIsCreateModalOpen(true)}
                className="btn-primary"
              >
                <Plus className="w-4 h-4" />
                <span>Create Exam</span>
              </button>
            </div>
          }
        />

        {/* Filter Controls Toolbar */}
        <FilterToolbar
          searchValue={searchTerm}
          onSearchChange={setSearchTerm}
          searchPlaceholder="Search exams by title or academic year..."
          activeFilterCount={activeFilterCount}
          onClearFilters={() => {
            setSearchTerm('');
            setSelectedClassId('');
            setSelectedType('');
            setSelectedStatus('');
          }}
          totalResults={pagination.total}
          filters={
            <>
              <select
                value={selectedClassId}
                onChange={(e) => {
                  setSelectedClassId(e.target.value ? Number(e.target.value) : '');
                  setPagination((prev) => ({ ...prev, page: 1 }));
                }}
                className="text-xs px-2.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-700 focus:bg-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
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
                value={selectedType}
                onChange={(e) => {
                  setSelectedType(e.target.value as ExamType | '');
                  setPagination((prev) => ({ ...prev, page: 1 }));
                }}
                className="text-xs px-2.5 py-2 bg-white border border-slate-300 rounded-lg text-slate-800 focus:bg-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500"
                aria-label="Filter by exam type"
              >
                <option value="">All Types</option>
                <option value="unit_test">Unit Test</option>
                <option value="midterm">Midterm Exam</option>
                <option value="final">Final Exam</option>
                <option value="practical">Practical / Lab</option>
                <option value="internal">Internal Assessment</option>
              </select>

              <select
                value={selectedStatus}
                onChange={(e) => {
                  setSelectedStatus(e.target.value as ExamStatus | '');
                  setPagination((prev) => ({ ...prev, page: 1 }));
                }}
                className="text-xs px-2.5 py-2 bg-white border border-slate-300 rounded-lg text-slate-800 focus:bg-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500"
                aria-label="Filter by status"
              >
                <option value="">All Statuses</option>
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="completed">Completed</option>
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
              onClick={() => fetchExams()}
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
            <span>Loading scheduled examinations...</span>
          </div>
        ) : exams.length === 0 ? (
          <EmptyState
            icon={Inbox}
            title={activeFilterCount > 0 ? 'No matching examinations' : 'No examinations scheduled'}
            description="Create a term exam to configure evaluation subjects and start grading students."
          />
        ) : (
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="sms-table">
                <thead>
                  <tr>
                    <th className="py-3 px-4">Examination Title</th>
                    <th className="py-3 px-4">Target Class & Batch</th>
                    <th className="py-3 px-3 text-center">Type</th>
                    <th className="py-3 px-4">Evaluation Window</th>
                    <th className="py-3 px-3 text-center">Subjects</th>
                    <th className="py-3 px-3 text-center">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {exams.map((exam) => (
                    <tr key={exam.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-4 whitespace-nowrap">
                        <button
                          onClick={() => navigate(`/admin/exams/${exam.id}`)}
                          className="font-bold text-slate-900 hover:text-teal-700 text-left block text-xs transition-colors"
                        >
                          {exam.name}
                        </button>
                        <span className="font-mono text-[10px] text-slate-400">
                          Term: {exam.academic_year}
                        </span>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span className="font-semibold text-slate-800 block text-xs">
                          {exam.class?.name || `Class #${exam.class_id}`}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          Div {exam.class?.division} &bull; Sem {exam.class?.semester}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-center uppercase font-mono text-[10px] font-semibold text-slate-700 whitespace-nowrap">
                        {exam.exam_type.replace('_', ' ')}
                      </td>
                      <td className="py-3 px-4 text-slate-500 whitespace-nowrap font-mono text-[11px]">
                        {exam.start_date} <span className="text-slate-400">&rarr;</span> {exam.end_date}
                      </td>
                      <td className="py-3 px-3 text-center font-mono font-bold text-indigo-700 whitespace-nowrap">
                        {exam.subjects_count ?? 0}
                      </td>
                      <td className="py-3 px-3 text-center whitespace-nowrap">
                        <StatusBadge status={exam.status} size="sm" />
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            onClick={() => navigate(`/admin/exams/${exam.id}/marks`)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-lg transition-colors"
                            title="Enter & Manage Marks"
                          >
                            <PenTool className="w-3 h-3" />
                            <span>Marks</span>
                          </button>

                          <button
                            onClick={() => navigate(`/admin/exams/${exam.id}`)}
                            className="btn-ghost"
                            title="Exam Details"
                            aria-label="Exam Details"
                          >
                            <ExternalLink className="w-3.5 h-3.5 text-slate-500 hover:text-indigo-600" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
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
              <strong className="text-slate-800">{pagination.totalPages}</strong> ({pagination.total} total exams)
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

      {/* Create Modal */}
      <CreateExamModal
        isOpen={isCreateModalOpen}
        classes={classes}
        onClose={() => setIsCreateModalOpen(false)}
        onSubmit={handleCreateSubmit}
        isLoading={isSubmitting}
      />

      {/* Publish / Status Dialog */}
      <PublishExamDialog
        isOpen={Boolean(publishTarget)}
        exam={publishTarget}
        targetStatus={targetStatus}
        onClose={() => setPublishTarget(null)}
        onConfirm={handlePublishConfirm}
        isLoading={isSubmitting}
      />
    </AdminLayout>
  );
};

export default ExamsPage;
