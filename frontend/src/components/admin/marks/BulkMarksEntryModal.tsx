import React, { useState, useEffect } from 'react';
import {
  X,
  Loader2,
  AlertCircle,
  Award,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { BulkMarkInput } from '../../../types/mark';
import { Exam, ExamSubject } from '../../../types/exam';
import { examService } from '../../../services/exam.service';
import { enrollmentService } from '../../../services/enrollment.service';
import { markService } from '../../../services/mark.service';

interface BulkMarksEntryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: BulkMarkInput) => Promise<void>;
  exam: Exam | null;
  initialSubjectId?: number;
  isLoading: boolean;
}

interface StudentMarkRow {
  studentId: number;
  studentNumber: string;
  fullName: string;
  marksObtained: string;
  remarks: string;
}

export const BulkMarksEntryModal: React.FC<BulkMarksEntryModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  exam,
  initialSubjectId,
  isLoading,
}) => {
  const [subjects, setSubjects] = useState<ExamSubject[]>([]);
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>('');
  const [studentRows, setStudentRows] = useState<StudentMarkRow[]>([]);
  const [isFetching, setIsFetching] = useState<boolean>(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Load Exam Subjects
  useEffect(() => {
    if (!isOpen || !exam) {
      setSubjects([]);
      setSelectedSubjectId('');
      setStudentRows([]);
      setFormError(null);
      return;
    }

    examService
      .getExamSubjects(exam.id)
      .then((subs) => {
        setSubjects(subs);
        if (initialSubjectId && subs.some((s) => s.subject_id === initialSubjectId)) {
          setSelectedSubjectId(initialSubjectId.toString());
        } else if (subs.length > 0) {
          setSelectedSubjectId(subs[0].subject_id.toString());
        }
      })
      .catch(() => {
        setFormError('Failed to load subjects assigned to this examination.');
      });
  }, [isOpen, exam, initialSubjectId]);

  // Load Class Students & Existing Marks when Subject is Selected
  useEffect(() => {
    if (!isOpen || !exam || !selectedSubjectId) {
      setStudentRows([]);
      return;
    }

    const subIdNum = Number(selectedSubjectId);
    setIsFetching(true);
    setFormError(null);

    Promise.all([
      // 1. Get enrolled students for the exam's class
      enrollmentService.getEnrollments({
        classId: exam.class_id,
        academicYear: exam.academic_year,
        status: 'active',
        limit: 100,
      }),
      // 2. Get any existing marks recorded for this exam & subject
      markService.getMarks({
        examId: exam.id,
        subjectId: subIdNum,
        limit: 100,
      }),
    ])
      .then(([enrollRes, marksRes]) => {
        const existingMarksMap = new Map<number, { marks: number; remarks: string | null }>();
        marksRes.marks.forEach((m) => {
          existingMarksMap.set(m.student_id, {
            marks: m.marks_obtained,
            remarks: m.remarks,
          });
        });

        const rows: StudentMarkRow[] = enrollRes.enrollments.map((en) => {
          const studentId = en.student.id;
          const existing = existingMarksMap.get(studentId);
          const studentName = en.student.fullName || `Student #${studentId}`;
          const studentNum = en.student.studentNumber || `STU-${studentId}`;

          return {
            studentId,
            studentNumber: studentNum,
            fullName: studentName,
            marksObtained: existing ? existing.marks.toString() : '',
            remarks: existing?.remarks || '',
          };
        });

        // Sort by student roll number/id
        rows.sort((a, b) => a.studentNumber.localeCompare(b.studentNumber));
        setStudentRows(rows);
      })
      .catch((err: any) => {
        setFormError(err?.message || 'Failed to load enrolled students and existing marks.');
      })
      .finally(() => {
        setIsFetching(false);
      });
  }, [isOpen, exam, selectedSubjectId]);

  if (!isOpen || !exam) return null;

  const currentSubject = subjects.find((s) => s.subject_id.toString() === selectedSubjectId);
  const maxMarks = currentSubject?.max_marks || 100;
  const passingMarks = currentSubject?.passing_marks || 40;

  const handleMarksChange = (studentId: number, value: string) => {
    setStudentRows((prev) =>
      prev.map((r) => (r.studentId === studentId ? { ...r, marksObtained: value } : r))
    );
  };

  const handleRemarksChange = (studentId: number, value: string) => {
    setStudentRows((prev) =>
      prev.map((r) => (r.studentId === studentId ? { ...r, remarks: value } : r))
    );
  };

  const handleFillAllPassing = () => {
    setStudentRows((prev) =>
      prev.map((r) => ({
        ...r,
        marksObtained: r.marksObtained === '' ? passingMarks.toString() : r.marksObtained,
      }))
    );
  };

  const handleClearAll = () => {
    setStudentRows((prev) =>
      prev.map((r) => ({
        ...r,
        marksObtained: '',
        remarks: '',
      }))
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!selectedSubjectId) {
      setFormError('Please select an examination subject.');
      return;
    }

    // Filter valid entered records
    const validRecords: { studentId: number; marksObtained: number; remarks?: string }[] = [];

    for (const row of studentRows) {
      if (row.marksObtained.trim() === '') continue; // Skip unentered rows

      const score = Number(row.marksObtained);
      if (isNaN(score) || score < 0) {
        setFormError(`Invalid score entered for ${row.fullName} (${row.studentNumber}). Must be a positive number.`);
        return;
      }
      if (score > maxMarks) {
        setFormError(`Marks for ${row.fullName} (${score}) cannot exceed maximum allowed (${maxMarks}).`);
        return;
      }

      validRecords.push({
        studentId: row.studentId,
        marksObtained: score,
        remarks: row.remarks.trim() || undefined,
      });
    }

    if (validRecords.length === 0) {
      setFormError('Please enter marks for at least one student before saving.');
      return;
    }

    try {
      await onSubmit({
        examId: exam.id,
        subjectId: Number(selectedSubjectId),
        records: validRecords,
      });
    } catch (err: any) {
      setFormError(err?.message || 'Failed to save marks evaluation.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-4xl w-full shadow-xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-teal-50 text-teal-700 border border-teal-200/80">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Bulk Marks Evaluation</h3>
              <p className="text-xs text-slate-500 font-mono">
                {exam.name} &bull; {exam.class?.name || `Class #${exam.class_id}`} &bull; {exam.academic_year}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={isLoading}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors disabled:opacity-50"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Controls Strip */}
        <div className="px-6 py-3 border-b border-slate-100 bg-slate-50/30 flex flex-wrap items-center justify-between gap-3 shrink-0">
          {/* Subject Dropdown */}
          <div className="flex items-center gap-2">
            <label className="text-xs font-semibold text-slate-700 whitespace-nowrap">
              Subject:
            </label>
            <select
              value={selectedSubjectId}
              onChange={(e) => setSelectedSubjectId(e.target.value)}
              disabled={isLoading || isFetching}
              className="text-xs px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-teal-500 font-medium"
            >
              {subjects.map((sub) => (
                <option key={sub.subject_id} value={sub.subject_id}>
                  {sub.subject_name} ({sub.subject_code}) &bull; Max: {sub.max_marks}
                </option>
              ))}
            </select>
          </div>

          {/* Quick Helper Actions */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleFillAllPassing}
              disabled={isLoading || isFetching || studentRows.length === 0}
              className="btn-secondary text-[11px] py-1 px-2.5"
            >
              Fill Empty with Passing ({passingMarks})
            </button>
            <button
              type="button"
              onClick={handleClearAll}
              disabled={isLoading || isFetching || studentRows.length === 0}
              className="btn-secondary text-[11px] py-1 px-2.5"
            >
              Clear
            </button>
          </div>
        </div>

        {/* Error Notification */}
        {formError && (
          <div className="mx-6 mt-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start gap-2 shrink-0">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{formError}</span>
          </div>
        )}

        {/* Table Body (Scrollable) */}
        <div className="flex-1 overflow-y-auto p-6">
          {isFetching ? (
            <div className="flex flex-col items-center justify-center p-12 text-slate-400 gap-2">
              <Loader2 className="w-6 h-6 animate-spin text-teal-600" />
              <span className="text-xs">Loading cohort roster and existing marks...</span>
            </div>
          ) : studentRows.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400 bg-slate-50 border border-dashed border-slate-200 rounded-xl">
              No active students enrolled in this cohort class for academic year {exam.academic_year}.
            </div>
          ) : (
            <div className="border border-slate-200 rounded-xl overflow-hidden shadow-xs">
              <table className="sms-table">
                <thead>
                  <tr>
                    <th className="py-2.5 px-3">Student ID</th>
                    <th className="py-2.5 px-3">Student Name</th>
                    <th className="py-2.5 px-3 w-32 text-center">Marks (Max: {maxMarks})</th>
                    <th className="py-2.5 px-3 w-28 text-center">Standing</th>
                    <th className="py-2.5 px-3">Remarks / Feedback</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {studentRows.map((row) => {
                    const score = Number(row.marksObtained);
                    const isEntered = row.marksObtained.trim() !== '' && !isNaN(score);
                    const isPass = isEntered && score >= passingMarks;
                    const isOverMax = isEntered && score > maxMarks;

                    return (
                      <tr key={row.studentId} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-2.5 px-3 font-mono font-bold text-teal-700 whitespace-nowrap">
                          {row.studentNumber}
                        </td>
                        <td className="py-2.5 px-3 font-semibold text-slate-900 whitespace-nowrap">
                          {row.fullName}
                        </td>
                        <td className="py-2 px-3">
                          <input
                            type="number"
                            min="0"
                            max={maxMarks}
                            step="any"
                            value={row.marksObtained}
                            onChange={(e) => handleMarksChange(row.studentId, e.target.value)}
                            placeholder="Score"
                            disabled={isLoading}
                            className={`w-full px-2.5 py-1.5 text-center font-mono font-bold text-xs bg-white border rounded-lg focus:outline-hidden focus:ring-2 transition-colors ${
                              isOverMax
                                ? 'border-rose-300 text-rose-700 bg-rose-50/50 focus:ring-rose-500'
                                : isEntered && isPass
                                ? 'border-emerald-300 text-emerald-800 bg-emerald-50/30 focus:ring-teal-500'
                                : isEntered && !isPass
                                ? 'border-rose-300 text-rose-800 bg-rose-50/30 focus:ring-rose-500'
                                : 'border-slate-300 text-slate-900 focus:ring-teal-500'
                            }`}
                          />
                        </td>
                        <td className="py-2.5 px-3 text-center whitespace-nowrap">
                          {isEntered ? (
                            isOverMax ? (
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-md border border-rose-200">
                                Over Max
                              </span>
                            ) : isPass ? (
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                                PASS
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-rose-800 bg-rose-50 px-2 py-0.5 rounded-md border border-rose-200">
                                <XCircle className="w-3 h-3 text-rose-600" />
                                FAIL
                              </span>
                            )
                          ) : (
                            <span className="text-[10px] text-slate-400 font-mono italic">Pending</span>
                          )}
                        </td>
                        <td className="py-2 px-3">
                          <input
                            type="text"
                            value={row.remarks}
                            onChange={(e) => handleRemarksChange(row.studentId, e.target.value)}
                            placeholder="Optional examiner note"
                            disabled={isLoading}
                            className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs text-slate-800 placeholder-slate-400 focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-teal-500"
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between shrink-0">
          <div className="text-xs text-slate-500">
            {studentRows.filter((r) => r.marksObtained.trim() !== '').length} of {studentRows.length} marks recorded
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={isLoading || isFetching || studentRows.length === 0}
              className="btn-primary"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Saving Marks...</span>
                </>
              ) : (
                <span>Save Marks Evaluation</span>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BulkMarksEntryModal;
