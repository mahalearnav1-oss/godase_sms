import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import AdminLayout from '../../layouts/AdminLayout';
import CreateExamModal from '../../components/admin/exams/CreateExamModal';
import ExamSubjectModal from '../../components/admin/exams/ExamSubjectModal';
import PublishExamDialog from '../../components/admin/exams/PublishExamDialog';
import { examService } from '../../services/exam.service';
import { academicService } from '../../services/academic.service';
import { resultService } from '../../services/result.service';
import {
  Exam,
  ExamSubject,
  ExamStatus,
} from '../../types/exam';
import { Subject, ClassEntity } from '../../types/academic';
import { ResultSummaryMetrics } from '../../types/result';
import {
  ArrowLeft,
  Award,
  BarChart3,
  CheckCircle2,
  XCircle,
  BookOpen,
  Plus,
  Trash2,
  Edit3,
  PenTool,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';

export const ExamDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [exam, setExam] = useState<Exam | null>(null);
  const [subjects, setSubjects] = useState<ExamSubject[]>([]);
  const [metrics, setMetrics] = useState<ResultSummaryMetrics | null>(null);
  const [allSubjects, setAllSubjects] = useState<Subject[]>([]);
  const [classes, setClasses] = useState<ClassEntity[]>([]);

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Modals state
  const [isEditExamOpen, setIsEditExamOpen] = useState<boolean>(false);
  const [isAddSubjectOpen, setIsAddSubjectOpen] = useState<boolean>(false);
  const [subjectToEdit, setSubjectToEdit] = useState<ExamSubject | null>(null);
  const [publishTarget, setPublishTarget] = useState<Exam | null>(null);
  const [targetStatus, setTargetStatus] = useState<ExamStatus>('published');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const fetchExamDetails = useCallback(async () => {
    if (!id || isNaN(Number(id))) {
      setErrorMessage('Invalid examination identifier');
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);
    try {
      const examId = Number(id);
      const [examData, subjectsData, metricsData, subjectsRes, classesRes] = await Promise.all([
        examService.getExamById(examId),
        examService.getExamSubjects(examId),
        resultService.getResultSummary({ examId }).catch(() => null),
        academicService.getSubjects({ limit: 100 }).catch(() => ({ subjects: [] })),
        academicService.getClasses({ limit: 100 }).catch(() => ({ classes: [] })),
      ]);

      setExam(examData);
      setSubjects(subjectsData);
      setMetrics(metricsData);
      setAllSubjects(subjectsRes.subjects || []);
      setClasses(classesRes.classes || []);
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to retrieve examination details');
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchExamDetails();
  }, [fetchExamDetails]);

  const handleEditExamSubmit = async (formData: any) => {
    if (!exam) return;
    setIsSubmitting(true);
    try {
      await examService.updateExam(exam.id, {
        name: formData.name,
        academicYear: formData.academicYear,
        examType: formData.examType,
        startDate: formData.startDate,
        endDate: formData.endDate,
      });
      setIsEditExamOpen(false);
      fetchExamDetails();
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to update exam');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSaveSubject = async (formData: any) => {
    if (!exam) return;
    setIsSubmitting(true);
    try {
      if (subjectToEdit) {
        await examService.updateExamSubject(exam.id, subjectToEdit.subject_id, {
          maxMarks: formData.maxMarks || 100,
          passingMarks: formData.passingMarks || 40,
        });
      } else {
        await examService.addExamSubject(exam.id, {
          subjectId: Number(formData.subjectId),
          maxMarks: formData.maxMarks || 100,
          passingMarks: formData.passingMarks || 40,
        });
      }
      setIsAddSubjectOpen(false);
      setSubjectToEdit(null);
      fetchExamDetails();
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to save subject evaluation');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRemoveSubject = async (subjectId: number) => {
    if (!exam) return;
    if (!window.confirm('Are you sure you want to remove this subject from this exam? Any entered marks will be deleted.')) {
      return;
    }

    try {
      await examService.removeExamSubject(exam.id, subjectId);
      fetchExamDetails();
    } catch (err: any) {
      alert(err?.message || 'Failed to remove subject');
    }
  };

  const handleConfirmStatusChange = async () => {
    if (!publishTarget) return;
    setIsSubmitting(true);
    try {
      await examService.updateExamStatus(publishTarget.id, { status: targetStatus });
      setPublishTarget(null);
      fetchExamDetails();
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to update status');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <AdminLayout title="Examination Details">
        <div className="bg-white border border-slate-200 rounded-2xl p-12 flex flex-col items-center justify-center space-y-3 shadow-sm">
          <RefreshCw className="w-8 h-8 text-teal-600 animate-spin" />
          <p className="text-xs font-medium text-slate-600">Loading examination details...</p>
        </div>
      </AdminLayout>
    );
  }

  if (errorMessage && !exam) {
    return (
      <AdminLayout title="Examination Details">
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center space-y-4 shadow-sm">
          <div className="inline-flex p-3 rounded-full bg-rose-50 text-rose-600 border border-rose-100">
            <AlertCircle className="w-8 h-8" />
          </div>
          <h3 className="text-base font-bold text-slate-900">{errorMessage}</h3>
          <Link
            to="/admin/exams"
            className="btn-primary inline-flex items-center gap-1.5"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Examinations List</span>
          </Link>
        </div>
      </AdminLayout>
    );
  }

  if (!exam) return null;

  const existingSubjectIds = subjects.map((s) => s.subject_id);
  const unconfiguredSubjects = allSubjects.filter(
    (s) => !existingSubjectIds.includes(s.id) && s.status === 'active'
  );

  return (
    <AdminLayout title={`Exam Details - ${exam.name}`}>
      <div className="space-y-6">
        {/* Navigation & Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/admin/exams')}
              className="p-2 rounded-xl text-slate-500 hover:text-slate-700 hover:bg-slate-100 border border-slate-200 transition-colors"
              title="Back to Exams"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <div className="flex items-center gap-2.5">
                <h2 className="text-xl font-bold text-slate-900 tracking-tight">{exam.name}</h2>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                    exam.status === 'published'
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      : exam.status === 'completed'
                      ? 'bg-slate-100 text-slate-700 border-slate-300'
                      : 'bg-amber-50 text-amber-800 border-amber-200'
                  }`}
                >
                  {exam.status.toUpperCase()}
                </span>
              </div>
              <p className="text-xs text-slate-500 font-mono mt-0.5">
                Cohort: {exam.class?.name} &bull; Academic Year: {exam.academic_year} &bull; Type: {exam.exam_type.toUpperCase()}
              </p>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate(`/admin/exams/${exam.id}/marks`)}
              className="btn-primary"
            >
              <PenTool className="w-3.5 h-3.5" />
              <span>Enter Marks</span>
            </button>

            {exam.status === 'draft' ? (
              <button
                onClick={() => {
                  setPublishTarget(exam);
                  setTargetStatus('published');
                }}
                className="px-3.5 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-semibold rounded-xl transition-colors"
              >
                Publish Results
              </button>
            ) : exam.status === 'published' ? (
              <button
                onClick={() => {
                  setPublishTarget(exam);
                  setTargetStatus('completed');
                }}
                className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 text-xs font-semibold rounded-xl transition-colors"
              >
                Mark Completed
              </button>
            ) : null}

            <button
              onClick={() => setIsEditExamOpen(true)}
              className="p-2 text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors border border-slate-200"
              title="Edit Exam"
            >
              <Edit3 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Metrics Summary Bar */}
        {metrics && metrics.totalStudents > 0 && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex items-center gap-3">
              <div className="p-3 rounded-xl bg-teal-50 text-teal-700 border border-teal-200/80">
                <BarChart3 className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider font-mono">Avg Score</div>
                <div className="text-lg font-bold text-slate-900 font-mono">{metrics.averagePercentage}%</div>
                <div className="text-[10px] text-slate-400 font-mono">{metrics.totalStudents} Students Evaluated</div>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex items-center gap-3">
              <div className="p-3 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200/80">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider font-mono">Passed</div>
                <div className="text-lg font-bold text-emerald-800 font-mono">{metrics.passed}</div>
                <div className="text-[10px] text-slate-400 font-mono">
                  {metrics.totalStudents > 0 ? Math.round((metrics.passed / metrics.totalStudents) * 100) : 0}% of cohort
                </div>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex items-center gap-3">
              <div className="p-3 rounded-xl bg-rose-50 text-rose-700 border border-rose-200/80">
                <XCircle className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider font-mono">Failed</div>
                <div className="text-lg font-bold text-rose-800 font-mono">{metrics.failed}</div>
                <div className="text-[10px] text-slate-400 font-mono">
                  {metrics.totalStudents > 0 ? Math.round((metrics.failed / metrics.totalStudents) * 100) : 0}% of cohort
                </div>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex items-center gap-3">
              <div className="p-3 rounded-xl bg-amber-50 text-amber-700 border border-amber-200/80">
                <Award className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider font-mono">Highest / Lowest</div>
                <div className="text-lg font-bold text-amber-800 font-mono">
                  {metrics.highestPercentage}% <span className="text-xs font-normal text-slate-400">/ {metrics.lowestPercentage}%</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Subjects Included in Examination */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-teal-700" />
              <h3 className="text-sm font-bold text-slate-900">
                Configured Subjects ({subjects.length})
              </h3>
            </div>

            <button
              onClick={() => {
                setSubjectToEdit(null);
                setIsAddSubjectOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200/80 text-xs font-semibold rounded-xl transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Subject</span>
            </button>
          </div>

          {subjects.length === 0 ? (
            <div className="p-8 border border-dashed border-slate-200 rounded-xl bg-slate-50 text-center text-xs text-slate-500 space-y-2">
              <BookOpen className="w-6 h-6 mx-auto text-slate-300" />
              <p>No subjects have been configured for this examination yet.</p>
              <p className="text-[11px] text-slate-400">Click "Add Subject" to configure test papers and scoring criteria.</p>
            </div>
          ) : (
            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="sms-table">
                <thead>
                  <tr>
                    <th className="py-2.5 px-4">Subject Name</th>
                    <th className="py-2.5 px-4">Code</th>
                    <th className="py-2.5 px-4 text-center">Credits</th>
                    <th className="py-2.5 px-4 text-center">Max Marks</th>
                    <th className="py-2.5 px-4 text-center">Passing Marks</th>
                    <th className="py-2.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {subjects.map((sub) => (
                    <tr key={sub.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-4 font-bold text-slate-900">{sub.subject_name}</td>
                      <td className="py-3 px-4 font-mono text-teal-700 font-bold">{sub.subject_code}</td>
                      <td className="py-3 px-4 text-center font-mono">{sub.credits}</td>
                      <td className="py-3 px-4 text-center font-mono font-bold text-slate-900">
                        {sub.max_marks}
                      </td>
                      <td className="py-3 px-4 text-center font-mono text-slate-700">
                        {sub.passing_marks}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            onClick={() => {
                              setSubjectToEdit(sub);
                              setIsAddSubjectOpen(true);
                            }}
                            className="p-1.5 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
                            title="Edit Marks Configuration"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleRemoveSubject(sub.subject_id)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                            title="Remove Subject"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>

      {/* Edit Exam Details Modal */}
      {isEditExamOpen && (
        <CreateExamModal
          isOpen={isEditExamOpen}
          onClose={() => setIsEditExamOpen(false)}
          onSubmit={handleEditExamSubmit}
          examToEdit={exam}
          classes={classes}
          isLoading={isSubmitting}
        />
      )}

      {/* Add / Edit Exam Subject Modal */}
      {isAddSubjectOpen && (
        <ExamSubjectModal
          isOpen={isAddSubjectOpen}
          onClose={() => {
            setIsAddSubjectOpen(false);
            setSubjectToEdit(null);
          }}
          onSubmit={handleSaveSubject}
          availableSubjects={subjectToEdit ? allSubjects : unconfiguredSubjects}
          subjectToEdit={subjectToEdit}
          isLoading={isSubmitting}
        />
      )}

      {/* Publish / Complete Status Modal */}
      {publishTarget && (
        <PublishExamDialog
          isOpen={Boolean(publishTarget)}
          onClose={() => setPublishTarget(null)}
          onConfirm={handleConfirmStatusChange}
          exam={publishTarget}
          targetStatus={targetStatus}
          isLoading={isSubmitting}
        />
      )}
    </AdminLayout>
  );
};

export default ExamDetailsPage;
