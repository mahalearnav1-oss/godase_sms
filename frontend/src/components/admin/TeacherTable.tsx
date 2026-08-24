import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, Edit3, UserX, UserCheck, Inbox } from 'lucide-react';
import { Teacher } from '../../types/teacher';
import StatusBadge from '../common/StatusBadge';
import EmptyState from '../common/EmptyState';

interface TeacherTableProps {
  teachers: Teacher[];
  isLoading: boolean;
  onEdit: (teacher: Teacher) => void;
  onToggleStatus: (teacher: Teacher) => void;
  isSearchActive: boolean;
}

export const TeacherTable: React.FC<TeacherTableProps> = ({
  teachers,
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

  if (teachers.length === 0) {
    return (
      <EmptyState
        icon={Inbox}
        title={isSearchActive ? 'No faculty found' : 'No faculty members registered'}
        description={
          isSearchActive
            ? 'Try adjusting your search query or reset status filters.'
            : 'Get started by adding teaching faculty and assigning instructional subjects.'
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
              <th className="py-3 px-4">Employee ID</th>
              <th className="py-3 px-4">Full Name</th>
              <th className="py-3 px-4">Department & Qualification</th>
              <th className="py-3 px-4">Specialization</th>
              <th className="py-3 px-4">Joining Date</th>
              <th className="py-3 px-3 text-center">Status</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {teachers.map((teacher) => {
              const isActive = teacher.status === 'active';

              return (
                <tr key={teacher.id} className="hover:bg-slate-50/80 transition-colors">
                  {/* Employee ID */}
                  <td className="py-3 px-4 font-mono font-bold text-teal-700 whitespace-nowrap">
                    {teacher.employee_number}
                  </td>

                  {/* Full Name */}
                  <td className="py-3 px-4 font-bold text-slate-900 whitespace-nowrap">
                    <button
                      onClick={() => navigate(`/admin/teachers/${teacher.id}`)}
                      className="hover:text-teal-700 text-left transition-colors"
                    >
                      {teacher.full_name}
                    </button>
                    <div className="text-[10px] text-slate-400 font-mono">
                      {teacher.email}
                    </div>
                  </td>

                  {/* Department & Qualification */}
                  <td className="py-3 px-4 whitespace-nowrap">
                    <span className="font-semibold text-slate-800 block text-xs">
                      {teacher.qualification || 'Academic Staff'}
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      {teacher.specialization || 'General'}
                    </span>
                  </td>

                  {/* Specialization */}
                  <td className="py-3 px-4 text-slate-600 whitespace-nowrap text-xs">
                    {teacher.specialization || 'General'}
                  </td>

                  {/* Joining Date */}
                  <td className="py-3 px-4 text-slate-500 whitespace-nowrap font-mono text-[11px]">
                    {teacher.joining_date}
                  </td>

                  {/* Status */}
                  <td className="py-3 px-3 text-center whitespace-nowrap">
                    <StatusBadge status={teacher.status} size="sm" />
                  </td>

                  {/* Actions */}
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1">
                      <button
                        onClick={() => navigate(`/admin/teachers/${teacher.id}`)}
                        className="btn-ghost"
                        title="View Faculty Profile"
                        aria-label="View Faculty Profile"
                      >
                        <Eye className="w-3.5 h-3.5 text-slate-500 hover:text-teal-700" />
                      </button>

                      <button
                        onClick={() => onEdit(teacher)}
                        className="btn-ghost"
                        title="Edit Faculty Details"
                        aria-label="Edit Faculty Details"
                      >
                        <Edit3 className="w-3.5 h-3.5 text-slate-500 hover:text-amber-600" />
                      </button>

                      <button
                        onClick={() => onToggleStatus(teacher)}
                        className="btn-ghost"
                        title={isActive ? 'Deactivate Teacher' : 'Reactivate Teacher'}
                        aria-label={isActive ? 'Deactivate Teacher' : 'Reactivate Teacher'}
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
        {teachers.map((teacher) => {
          const isActive = teacher.status === 'active';
          return (
            <div key={teacher.id} className="p-4 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="font-mono text-[10px] font-bold text-teal-700 block">
                    {teacher.employee_number}
                  </span>
                  <button
                    onClick={() => navigate(`/admin/teachers/${teacher.id}`)}
                    className="font-bold text-slate-900 text-xs text-left hover:text-teal-700"
                  >
                    {teacher.full_name}
                  </button>
                </div>
                <StatusBadge status={teacher.status} size="sm" />
              </div>

              <div className="text-[11px] text-slate-500 space-y-0.5">
                <div className="font-mono">{teacher.email}</div>
                <div>Dept: {teacher.qualification || 'Academic Staff'}</div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  onClick={() => navigate(`/admin/teachers/${teacher.id}`)}
                  className="btn-secondary py-1 px-2.5 text-xs"
                >
                  <Eye className="w-3 h-3" />
                  <span>Profile</span>
                </button>
                <button
                  onClick={() => onEdit(teacher)}
                  className="btn-secondary py-1 px-2.5 text-xs"
                >
                  <Edit3 className="w-3 h-3" />
                  <span>Edit</span>
                </button>
                <button
                  onClick={() => onToggleStatus(teacher)}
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

export default TeacherTable;
