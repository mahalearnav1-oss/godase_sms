import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import AdminLayout from '../../layouts/AdminLayout';
import BulkMarksEntryModal from '../../components/admin/marks/BulkMarksEntryModal';
import EditMarkModal from '../../components/admin/marks/EditMarkModal';
import StudentResultModal from '../../components/admin/results/StudentResultModal';
import { examService } from '../../services/exam.service';
import { markService } from '../../services/mark.service';
import { resultService } from '../../services/result.service';
import { Exam, ExamSubject } from '../../types/exam';
import { StudentMark, BulkMarkInput, UpdateMarkInput } from '../../types/mark';
import { StudentExamResult } from '../../types/result';
import {
  ArrowLeft,
  PenTool,
  Search,
  AlertCircle,
  RefreshCw,
  Edit3,
  FileText,
  Inbox,
  X,
} from 'lucide-react';

export const ExamMarksPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [exams, setExams] = useState<Exam[]>([]);
  const [selectedExamId, setSelectedExamId] = useState<string>(id || '');
  const [exam, setExam] = useState<Exam | null>(null);
  const [subjects, setSubjects] = useState<ExamSubject[]>([]);
  const [marks, setMarks] = useState<StudentMark[]>([]);

  const [selectedSubjectId, setSelectedSubjectId] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'PASS' | 'FAIL'>('ALL');
  const [searchTerm, setSearchTerm] = useState<string>('');

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // Modals
  const [isBulkModalOpen, setIsBulkModalOpen] = useState<boolean>(false);
  const [editTarget, setEditTarget] = useState<StudentMark | null>(null);
  const [viewResult, setViewResult] = useState<StudentExamResult | null>(null);

  // Load all exams for switcher dropdown
  useEffect(() => {
    examService.getExams({ limit: 100 }).then((res) => {
      setExams(res.exams);
      if (!selectedExamId && res.exams.length > 0) {
        setSelectedExamId(String(res.exams[0].id));
      }
    }).catch(() => {});
  }, [selectedExamId]);

  const fetchMarks = useCallback(async () => {
    if (!selectedExamId) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);
    try {
      const examId = Number(selectedExamId);
      const [examData, subjectsData, marksData] = await Promise.all([
        examService.getExamById(examId),
        examService.getExamSubjects(examId),
        markService.getMarks({
          examId,
          subjectId: selectedSubjectId ? Number(selectedSubjectId) : undefined,
          limit: 200,
        }),
      ]);

      setExam(examData);
      setSubjects(subjectsData);
      setMarks(marksData.marks || []);
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to load exam marks');
    } finally {
      setIsLoading(false);
    }
  }, [selectedExamId, selectedSubjectId]);

  useEffect(() => {
    fetchMarks();
  }, [fetchMarks]);

  const handleOpenResultModal = async (studentId: number) => {
    if (!selectedExamId) return;
    try {
      const data = await resultService.getStudentResults(studentId, Number(selectedExamId));
      if (data.result) {
        setViewResult(data.result);
      } else if (data.results && data.results.length > 0) {
        setViewResult(data.results[0]);
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to load grade card');
    }
  };

  const handleBulkMarksSubmit = async (payload: BulkMarkInput) => {
    setIsSubmitting(true);
    try {
      await markService.createBulkMarks(payload);
      setIsBulkModalOpen(false);
      fetchMarks();
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditMarkSubmit = async (payload: UpdateMarkInput) => {
    if (!editTarget) return;
    setIsSubmitting(true);
    try {
      await markService.updateMark(editTarget.id, payload);
      setEditTarget(null);
      fetchMarks();
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredMarks = marks.filter((m) => {
    if (statusFilter !== 'ALL' && m.status !== statusFilter) {
      return false;
    }
    if (searchTerm.trim()) {
      const query = searchTerm.toLowerCase();
      const nameMatch = m.student_name?.toLowerCase().includes(query);
      const numMatch = m.student_number?.toLowerCase().includes(query);
      const subMatch = m.subject_name?.toLowerCase().includes(query);
      if (!nameMatch && !numMatch && !subMatch) return false;
    }
    return true;
  });

  return (
    <AdminLayout title="Marks & Student Results">
      <div className="space-y-5">
        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center gap-3">
            {id && (
              <button
                onClick={() => navigate(`/admin/exams/${id}`)}
                className="p-2 rounded-xl text-slate-500 hover:text-slate-700 hover:bg-slate-100 border border-slate-200 transition-colors"
                title="Back to Exam Details"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <div>
              <div className="flex items-center gap-2.5">
                <h2 className="text-xl font-bold text-slate-900 tracking-tight">
                  {exam ? `${exam.name} - Marks Evaluation` : 'Student Marks & Results'}
                </h2>
                {exam && (
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-teal-50 text-teal-800 border border-teal-200/80 font-mono">
                    {marks.length} Recorded Marks
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Record, edit, and evaluate subject marks and review student standing.
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsBulkModalOpen(true)}
            disabled={!exam || subjects.length === 0}
            className="btn-primary"
          >
            <PenTool className="w-4 h-4" />
            <span>Enter Marks</span>
          </button>
        </div>

        {/* Filter Bar */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 w-full sm:w-auto flex-wrap sm:flex-nowrap">
            {/* Exam selector */}
            <select
              value={selectedExamId}
              onChange={(e) => setSelectedExamId(e.target.value)}
              className="px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-teal-500 font-semibold"
            >
              <option value="">Select Exam</option>
              {exams.map((ex) => (
                <option key={ex.id} value={ex.id}>
                  {ex.name} ({ex.class?.name})
                </option>
              ))}
            </select>

            {/* Subject filter */}
            <select
              value={selectedSubjectId}
              onChange={(e) => setSelectedSubjectId(e.target.value)}
              className="px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-700 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-teal-500 font-medium"
              disabled={!exam || subjects.length === 0}
            >
              <option value="">Subject: All</option>
              {subjects.map((s) => (
                <option key={s.subject_id} value={s.subject_id}>
                  {s.subject_name} ({s.subject_code})
                </option>
              ))}
            </select>

            {/* Pass / Fail filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-700 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-teal-500 font-medium"
            >
              <option value="ALL">Status: All</option>
              <option value="PASS">PASS Only</option>
              <option value="FAIL">FAIL Only</option>
            </select>
          </div>

          <div className="relative w-full sm:max-w-xs">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search student or ID..."
              className="w-full pl-9 pr-8 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-teal-500"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-slate-400 hover:text-slate-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Error Alert */}
        {errorMessage && (
          <div className="flex items-center justify-between p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
            <div className="flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
            <button
              onClick={() => fetchMarks()}
              className="inline-flex items-center gap-1 px-3 py-1 bg-rose-100 hover:bg-rose-200 text-rose-800 font-semibold rounded-lg"
            >
              <RefreshCw className="w-3 h-3" />
              <span>Retry</span>
            </button>
          </div>
        )}

        {/* Marks Table */}
        {isLoading ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-sm animate-pulse">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-5 bg-slate-200 rounded w-full" />
            ))}
          </div>
        ) : filteredMarks.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center shadow-sm space-y-3">
            <div className="inline-flex p-3 rounded-full bg-slate-100 text-slate-400">
              <Inbox className="w-8 h-8" />
            </div>
            <h3 className="text-base font-bold text-slate-800">No student marks recorded</h3>
            <p className="text-xs text-slate-500">
              Click "Enter Marks" to record scores for students in this examination cohort.
            </p>
          </div>
        ) : (
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="sms-table">
                <thead>
                  <tr>
                    <th className="py-3 px-4">Student</th>
                    <th className="py-3 px-4">Subject</th>
                    <th className="py-3 px-4 text-center">Marks Obtained</th>
                    <th className="py-3 px-4 text-center">Percentage</th>
                    <th className="py-3 px-4 text-center">Grade</th>
                    <th className="py-3 px-4 text-center">Status</th>
                    <th className="py-3 px-4">Remarks</th>
                    <th className="py-3 px-4">Evaluator</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {filteredMarks.map((m) => {
                    const isPass = m.status === 'PASS';
                    const pct = m.max_marks ? ((m.marks_obtained / m.max_marks) * 100).toFixed(1) : '0.0';
                    return (
                      <tr key={m.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-3 px-4">
                          <div
                            onClick={() => handleOpenResultModal(m.student_id)}
                            className="font-bold text-slate-900 hover:text-teal-700 cursor-pointer transition-colors"
                          >
                            {m.student_name}
                          </div>
                          <div className="text-[11px] text-teal-700 font-mono font-bold">{m.student_number}</div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-semibold text-slate-800">{m.subject_name}</div>
                          <div className="text-[11px] text-slate-400 font-mono">{m.subject_code}</div>
                        </td>
                        <td className="py-3 px-4 text-center font-mono font-bold text-slate-900">
                          {m.marks_obtained} <span className="text-slate-400 font-normal">/ {m.max_marks}</span>
                        </td>
                        <td className="py-3 px-4 text-center font-mono font-bold text-slate-800">
                          {pct}%
                        </td>
                        <td className="py-3 px-4 text-center font-bold text-teal-800 text-sm font-mono">
                          {m.grade}
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-[10px] font-bold border ${
                              isPass
                                ? 'bg-emerald-50 text-emerald-800 border-emerald-200/80'
                                : 'bg-rose-50 text-rose-800 border-rose-200/80'
                            }`}
                          >
                            {m.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-slate-500 text-xs max-w-[150px] truncate">
                          {m.remarks || <span className="text-slate-300 italic">-</span>}
                        </td>
                        <td className="py-3 px-4 text-slate-600 font-medium">
                          {m.entered_by_name || 'Faculty Evaluator'}
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1">
                            <button
                              onClick={() => handleOpenResultModal(m.student_id)}
                              className="p-1.5 text-slate-500 hover:text-teal-700 hover:bg-teal-50 rounded-lg transition-colors"
                              title="View Full Grade Card"
                            >
                              <FileText className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => setEditTarget(m)}
                              className="p-1.5 text-slate-500 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
                              title="Edit Marks"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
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
      </div>

      {/* Bulk Marks Entry Modal */}
      {isBulkModalOpen && exam && (
        <BulkMarksEntryModal
          isOpen={isBulkModalOpen}
          onClose={() => setIsBulkModalOpen(false)}
          onSubmit={handleBulkMarksSubmit}
          exam={exam}
          isLoading={isSubmitting}
        />
      )}

      {/* Edit Single Mark Modal */}
      {editTarget && (
        <EditMarkModal
          isOpen={Boolean(editTarget)}
          onClose={() => setEditTarget(null)}
          onSubmit={handleEditMarkSubmit}
          mark={editTarget}
          isLoading={isSubmitting}
        />
      )}

      {/* View Full Student Grade Card */}
      {viewResult && (
        <StudentResultModal
          isOpen={Boolean(viewResult)}
          onClose={() => setViewResult(null)}
          result={viewResult}
        />
      )}
    </AdminLayout>
  );
};

export default ExamMarksPage;
