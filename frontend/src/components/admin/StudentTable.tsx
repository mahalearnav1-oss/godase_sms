import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, Edit3, UserX, UserCheck, Inbox } from 'lucide-react';
import { Student } from '../../types/student';
import StatusBadge from '../common/StatusBadge';
import EmptyState from '../common/EmptyState';

interface StudentTableProps {
  students: Student[];
  isLoading: boolean;
  onEdit: (student: Student) => void;
  onToggleStatus: (student: Student) => void;
  isSearchActive: boolean;
}

export const StudentTable: React.FC<StudentTableProps> = ({
  students,
  isLoading,
  onEdit,
  onToggleStatus,
  isSearchActive,
}) => {
  const navigate = useNavigate();

  if (isLoading) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        <div className="p-6 space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="flex items-center gap-4 animate-pulse">
              <div className="h-4 bg-slate-100 rounded w-24" />
              <div className="h-4 bg-slate-100 rounded w-36" />
              <div className="h-4 bg-slate-100 rounded w-48 hidden md:block" />
              <div className="h-4 bg-slate-100 rounded w-28 hidden lg:block" />
              <div className="h-4 bg-slate-100 rounded w-16 ml-auto" />
              <div className="h-6 bg-slate-100 rounded-lg w-20" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (students.length === 0) {
    return (
      <EmptyState
        icon={Inbox}
        title={isSearchActive ? 'No students match your search' : 'No students registered'}
        description={
          isSearchActive
            ? 'Try adjusting your search criteria or clear status filters.'
            : 'Get started by enrolling a new student into an academic program.'
        }
      />
    );
  }

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
      {/* Desktop Table View */}
      <div className="hidden md:block overflow-x-auto">
        <table className="sms-table">
          <thead>
            <tr>
              <th className="py-3 px-4">Student ID</th>
              <th className="py-3 px-4">Full Name</th>
              <th className="py-3 px-4">Email</th>
              <th className="py-3 px-4">Class / Division</th>
              <th className="py-3 px-4">Admission</th>
              <th className="py-3 px-3 text-center">Status</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {students.map((student) => {
              const isActive = student.status === 'active';

              return (
                <tr key={student.id} className="hover:bg-slate-50/80 transition-colors">
                  {/* Student ID */}
                  <td className="py-3 px-4 font-mono font-bold text-teal-700 whitespace-nowrap">
                    {student.student_number}
                  </td>

                  {/* Full Name */}
                  <td className="py-3 px-4 font-bold text-slate-900 whitespace-nowrap">
                    <button
                      onClick={() => navigate(`/admin/students/${student.id}`)}
                      className="hover:text-teal-700 text-left transition-colors"
                    >
                      {student.full_name}
                    </button>
                  </td>

                  {/* Email */}
                  <td className="py-3 px-4 text-slate-600 whitespace-nowrap font-mono text-[11px]">
                    {student.email}
                  </td>

                  {/* Class / Course */}
                  <td className="py-3 px-4 whitespace-nowrap">
                    {student.active_class_name ? (
                      <div>
                        <span className="font-bold text-slate-800 block text-xs">
                          {student.active_class_name}
                        </span>
                        {student.active_course_name && (
                          <span className="text-[10px] text-slate-400 block truncate max-w-[160px]">
                            {student.active_course_name}
                          </span>
                        )}
                      </div>
                    ) : (
                      <span className="text-slate-400 italic text-[11px]">Unassigned</span>
                    )}
                  </td>

                  {/* Admission Date */}
                  <td className="py-3 px-4 text-slate-500 whitespace-nowrap font-mono text-[11px]">
                    {student.admission_date}
                  </td>

                  {/* Status */}
                  <td className="py-3 px-3 text-center whitespace-nowrap">
                    <StatusBadge status={student.status} size="sm" />
                  </td>

                  {/* Actions */}
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1">
                      <button
                        onClick={() => navigate(`/admin/students/${student.id}`)}
                        className="btn-ghost"
                        title="View Student Profile"
                        aria-label="View Student Profile"
                      >
                        <Eye className="w-3.5 h-3.5 text-slate-500 hover:text-teal-700" />
                      </button>

                      <button
                        onClick={() => onEdit(student)}
                        className="btn-ghost"
                        title="Edit Student Information"
                        aria-label="Edit Student Information"
                      >
                        <Edit3 className="w-3.5 h-3.5 text-slate-500 hover:text-amber-600" />
                      </button>

                      <button
                        onClick={() => onToggleStatus(student)}
                        className="btn-ghost"
                        title={isActive ? 'Deactivate Student' : 'Reactivate Student'}
                        aria-label={isActive ? 'Deactivate Student' : 'Reactivate Student'}
                      >
                        {isActive ? (
                          <UserX className="w-3.5 h-3.5 text-slate-500 hover:text-rose-600" />
                        ) : (
                          <UserCheck className="w-3.5 h-3.5 text-slate-500 hover:text-emerald-600" />
                        )}
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Card Layout */}
      <div className="md:hidden divide-y divide-slate-100">
        {students.map((student) => {
          const isActive = student.status === 'active';
          return (
            <div key={student.id} className="p-4 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="font-mono text-[10px] font-bold text-teal-700 block">
                    {student.student_number}
                  </span>
                  <button
                    onClick={() => navigate(`/admin/students/${student.id}`)}
                    className="font-bold text-slate-900 text-xs text-left hover:text-teal-700"
                  >
                    {student.full_name}
                  </button>
                </div>
                <StatusBadge status={student.status} size="sm" />
              </div>

              <div className="text-[11px] text-slate-500 space-y-0.5">
                <div className="font-mono">{student.email}</div>
                <div>Class: {student.active_class_name || 'Unassigned'}</div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  onClick={() => navigate(`/admin/students/${student.id}`)}
                  className="btn-secondary py-1 px-2.5 text-xs"
                >
                  <Eye className="w-3 h-3" />
                  <span>Profile</span>
                </button>
                <button
                  onClick={() => onEdit(student)}
                  className="btn-secondary py-1 px-2.5 text-xs"
                >
                  <Edit3 className="w-3 h-3" />
                  <span>Edit</span>
                </button>
                <button
                  onClick={() => onToggleStatus(student)}
                  className="btn-secondary py-1 px-2.5 text-xs"
                >
                  {isActive ? <UserX className="w-3 h-3 text-rose-500" /> : <UserCheck className="w-3 h-3 text-emerald-500" />}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default StudentTable;
