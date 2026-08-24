import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import AdminLayout from '../../layouts/AdminLayout';
import TeacherModal from '../../components/admin/TeacherModal';
import TeacherStatusDialog from '../../components/admin/TeacherStatusDialog';
import StatusBadge from '../../components/common/StatusBadge';
import { teacherService } from '../../services/teacher.service';
import { academicService } from '../../services/academic.service';
import { Teacher, UpdateTeacherInput } from '../../types/teacher';
import { TeacherAssignment } from '../../types/academic';
import {
  ArrowLeft,
  Mail,
  Phone,
  MapPin,
  GraduationCap,
  Edit3,
  UserX,
  UserCheck,
  AlertCircle,
  RefreshCw,
  BookOpen,
} from 'lucide-react';

export const TeacherDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [teacher, setTeacher] = useState<Teacher | null>(null);
  const [assignments, setAssignments] = useState<TeacherAssignment[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Modal & Dialog state
  const [isEditModalOpen, setIsEditModalOpen] = useState<boolean>(false);
  const [isStatusDialogOpen, setIsStatusDialogOpen] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const fetchTeacher = useCallback(async () => {
    if (!id || isNaN(Number(id))) {
      setErrorMessage('Invalid faculty identifier');
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);
    try {
      const [teacherData, assignmentsData] = await Promise.all([
        teacherService.getTeacherById(Number(id)),
        academicService.getTeacherAssignments({ teacher_id: Number(id) }).catch(() => []),
      ]);
      setTeacher(teacherData);
      setAssignments(assignmentsData);
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to retrieve faculty details');
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchTeacher();
  }, [fetchTeacher]);

  const handleEditSubmit = async (formData: UpdateTeacherInput) => {
    if (!teacher) return;
    setIsSubmitting(true);
    try {
      const updated = await teacherService.updateTeacher(teacher.id, formData);
      setTeacher(updated);
      setIsEditModalOpen(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmStatusChange = async () => {
    if (!teacher) return;
    setIsSubmitting(true);
    try {
      const nextStatus = teacher.status === 'active' ? 'inactive' : 'active';
      const updated = await teacherService.updateTeacherStatus(teacher.id, nextStatus);
      setTeacher(updated);
      setIsStatusDialogOpen(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <AdminLayout title="Faculty Details">
        <div className="bg-white border border-slate-200 rounded-xl p-16 flex flex-col items-center justify-center space-y-3 shadow-sm">
          <RefreshCw className="w-6 h-6 text-teal-600 animate-spin" />
          <p className="text-xs font-semibold text-slate-600">Loading faculty dossier...</p>
        </div>
      </AdminLayout>
    );
  }

  if (errorMessage || !teacher) {
    return (
      <AdminLayout title="Faculty Details">
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center space-y-4 shadow-sm">
          <AlertCircle className="w-10 h-10 text-rose-500 mx-auto" />
          <h3 className="text-base font-bold text-slate-800">Faculty Profile Not Found</h3>
          <p className="text-xs text-slate-500">{errorMessage || 'The requested teacher record does not exist.'}</p>
          <button
            onClick={() => navigate('/admin/teachers')}
            className="btn-primary"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Faculty Directory</span>
          </button>
        </div>
      </AdminLayout>
    );
  }

  const isActive = teacher.status === 'active';

  return (
    <AdminLayout title={`Faculty - ${teacher.full_name}`}>
      <div className="space-y-6">
        
        {/* Navigation Breadcrumb */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => navigate('/admin/teachers')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-teal-700 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Faculty Directory</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsEditModalOpen(true)}
              className="btn-secondary"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Edit Details</span>
            </button>

            <button
              onClick={() => setIsStatusDialogOpen(true)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors ${
                isActive
                  ? 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100'
                  : 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
              }`}
            >
              {isActive ? <UserX className="w-3.5 h-3.5" /> : <UserCheck className="w-3.5 h-3.5" />}
              <span>{isActive ? 'Deactivate' : 'Reactivate'}</span>
            </button>
          </div>
        </div>

        {/* Profile Banner Card */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-xl bg-teal-700 text-white font-bold flex items-center justify-center text-xl shadow-sm shrink-0">
                {teacher.full_name.slice(0, 2).toUpperCase()}
              </div>

              <div className="space-y-1">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h1 className="text-xl font-bold text-slate-900">{teacher.full_name}</h1>
                  <StatusBadge status={teacher.status} size="sm" />
                </div>
                <div className="flex items-center gap-3 text-xs text-slate-500 font-mono flex-wrap">
                  <span className="font-bold text-teal-700">{teacher.employee_number}</span>
                  <span>&bull;</span>
                  <span className="capitalize">{teacher.gender || 'Not specified'}</span>
                  <span>&bull;</span>
                  <span>Joined: {teacher.joining_date}</span>
                </div>
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-right">
              <span className="text-[10px] font-bold text-teal-800 uppercase tracking-wider block font-mono">Qualification & Field</span>
              <span className="font-bold text-slate-900 text-sm block">
                {teacher.qualification || 'Faculty Member'}
              </span>
              <span className="text-[11px] text-slate-500 block">
                {teacher.specialization || 'General Academic Instruction'}
              </span>
            </div>
          </div>

          {/* Contact & Professional Details Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-4 border-t border-slate-100 text-xs">
            <div className="flex items-center gap-2.5 text-slate-600">
              <Mail className="w-4 h-4 text-slate-400 shrink-0" />
              <span className="font-mono text-[11px] truncate">{teacher.email}</span>
            </div>
            <div className="flex items-center gap-2.5 text-slate-600">
              <Phone className="w-4 h-4 text-slate-400 shrink-0" />
              <span className="font-mono text-[11px]">{teacher.phone || 'No phone recorded'}</span>
            </div>
            <div className="flex items-center gap-2.5 text-slate-600">
              <GraduationCap className="w-4 h-4 text-slate-400 shrink-0" />
              <span>{teacher.qualification || 'Qualification not specified'}</span>
            </div>
            <div className="flex items-center gap-2.5 text-slate-600">
              <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
              <span className="truncate">{teacher.address || 'No address registered'}</span>
            </div>
          </div>
        </div>

        {/* Course & Class Subject Assignments */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <BookOpen className="w-4 h-4 text-teal-700" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 font-mono">
              Instructional Course Assignments
            </h3>
          </div>

          {assignments && assignments.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="sms-table">
                <thead>
                  <tr>
                    <th className="py-2.5 px-3">Subject Module</th>
                    <th className="py-2.5 px-3">Subject Code</th>
                    <th className="py-2.5 px-3">Class & Division</th>
                    <th className="py-2.5 px-3">Allocated Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {assignments.map((a) => (
                    <tr key={a.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-2.5 px-3 font-bold text-slate-900">{a.subject_name}</td>
                      <td className="py-2.5 px-3 font-mono text-[11px] text-slate-500">{a.subject_code}</td>
                      <td className="py-2.5 px-3 font-semibold text-slate-800">{a.class_name}</td>
                      <td className="py-2.5 px-3 font-mono text-[11px] text-slate-500">
                        {a.created_at ? new Date(a.created_at).toLocaleDateString() : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-8 text-center text-xs text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200">
              No active subject teaching assignments recorded for this faculty member.
            </div>
          )}
        </div>

      </div>

      {/* Modals & Dialogs */}
      {isEditModalOpen && (
        <TeacherModal
          isOpen={isEditModalOpen}
          teacher={teacher}
          onClose={() => setIsEditModalOpen(false)}
          onSubmit={handleEditSubmit}
          isLoading={isSubmitting}
        />
      )}

      {isStatusDialogOpen && (
        <TeacherStatusDialog
          isOpen={isStatusDialogOpen}
          teacher={teacher}
          targetStatus={isActive ? 'inactive' : 'active'}
          onClose={() => setIsStatusDialogOpen(false)}
          onConfirm={handleConfirmStatusChange}
          isLoading={isSubmitting}
        />
      )}
    </AdminLayout>
  );
};

export default TeacherDetailsPage;
