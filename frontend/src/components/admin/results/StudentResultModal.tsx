import React from 'react';
import { X, Award, BookOpen, GraduationCap } from 'lucide-react';
import { StudentExamResult } from '../../../types/result';

interface StudentResultModalProps {
  isOpen: boolean;
  onClose: () => void;
  result: StudentExamResult | null;
}

export const StudentResultModal: React.FC<StudentResultModalProps> = ({
  isOpen,
  onClose,
  result,
}) => {
  if (!isOpen || !result) return null;

  const isPass = result.summary.status === 'PASS';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-2xl w-full shadow-xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-teal-50 text-teal-700 border border-teal-200/80">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Academic Grade Card</h3>
              <p className="text-xs text-slate-500 font-mono">
                {result.exam.name} &bull; {result.exam.academicYear}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Student & Overall Result Hero Card */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-5 rounded-2xl bg-[#0B1324] border border-[#111C32] text-white shadow-md">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs text-teal-400 font-bold uppercase tracking-wider font-mono">
                <GraduationCap className="w-4 h-4" />
                <span>Student Dossier</span>
              </div>
              <div className="text-lg font-bold">{result.student.fullName}</div>
              <div className="text-xs text-slate-300 font-mono">
                ID: {result.student.studentNumber} &bull; {result.exam.class.name} (Div {result.exam.class.division})
              </div>
            </div>

            <div className="flex items-center gap-3 bg-white/5 backdrop-blur-sm p-3 rounded-xl border border-white/10">
              <div className="text-right">
                <div className="text-[10px] uppercase tracking-wider text-slate-400 font-mono">Overall Score</div>
                <div className="text-2xl font-black font-mono text-white">
                  {result.summary.percentage}%
                </div>
                <div className="text-[11px] text-slate-300 font-mono">
                  {result.summary.totalMarks} / {result.summary.maxMarks} Marks
                </div>
              </div>

              <div className="h-10 w-[1px] bg-white/20" />

              <div className="text-center space-y-0.5">
                <div className="text-[10px] uppercase tracking-wider text-slate-400 font-mono">Grade</div>
                <div className="text-xl font-black text-amber-300 font-mono">{result.summary.grade}</div>
                <span
                  className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    isPass
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                      : 'bg-rose-500/20 text-rose-300 border border-rose-400/30'
                  }`}
                >
                  {result.summary.status}
                </span>
              </div>
            </div>
          </div>

          {/* Subject Marks Table */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
              <BookOpen className="w-4 h-4 text-teal-700" />
              <span>Subject Performance ({result.subjects.length} Subjects Evaluated)</span>
            </div>

            <div className="border border-slate-200 rounded-xl overflow-hidden shadow-xs">
              <table className="sms-table">
                <thead>
                  <tr>
                    <th className="py-2.5 px-4">Subject</th>
                    <th className="py-2.5 px-4 text-center">Score / Max</th>
                    <th className="py-2.5 px-4 text-center">% Score</th>
                    <th className="py-2.5 px-4 text-center">Grade</th>
                    <th className="py-2.5 px-4 text-center">Status</th>
                    <th className="py-2.5 px-4">Remarks</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {result.subjects.map((sub) => {
                    const isSubPass = sub.status === 'PASS';
                    return (
                      <tr key={sub.subjectId} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-3 px-4">
                          <div className="font-semibold text-slate-900">{sub.subject}</div>
                          <div className="font-mono text-[10px] text-teal-700 font-bold">{sub.subjectCode}</div>
                        </td>
                        <td className="py-3 px-4 text-center font-mono font-semibold text-slate-800">
                          {sub.marks} / {sub.maxMarks}
                        </td>
                        <td className="py-3 px-4 text-center font-mono font-bold text-slate-900">
                          {sub.percentage}%
                        </td>
                        <td className="py-3 px-4 text-center font-bold text-teal-800 font-mono">
                          {sub.grade}
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold border ${
                              isSubPass
                                ? 'bg-emerald-50 text-emerald-800 border-emerald-200/80'
                                : 'bg-rose-50 text-rose-800 border-rose-200/80'
                            }`}
                          >
                            {sub.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-slate-500 text-[11px] max-w-[140px] truncate">
                          {sub.remarks || <span className="text-slate-300 italic">-</span>}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/50 flex items-center justify-end shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="btn-secondary"
          >
            Close Grade Card
          </button>
        </div>
      </div>
    </div>
  );
};

export default StudentResultModal;
