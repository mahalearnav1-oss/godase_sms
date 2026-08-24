import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import AdminLayout from '../../layouts/AdminLayout';
import StudentModal from '../../components/admin/StudentModal';
import StudentStatusDialog from '../../components/admin/StudentStatusDialog';
import EnrollModal from '../../components/admin/enrollment/EnrollModal';
import TransferModal from '../../components/admin/enrollment/TransferModal';
import StudentResultModal from '../../components/admin/results/StudentResultModal';
import StatusBadge from '../../components/common/StatusBadge';
import { studentService } from '../../services/student.service';
import { attendanceService } from '../../services/attendance.service';
import { resultService } from '../../services/result.service';
import { academicService } from '../../services/academic.service';
import { enrollmentService } from '../../services/enrollment.service';
import { Student, UpdateStudentInput } from '../../types/student';
import { AttendanceSummary } from '../../types/attendance';
import { StudentExamResult } from '../../types/result';
import { Course, ClassEntity } from '../../types/academic';
import { CreateEnrollmentInput, TransferEnrollmentInput } from '../../types/enrollment';
import {
  ArrowLeft,
  Mail,
  Phone,
  Calendar,
  MapPin,
  Edit3,
  UserX,
  UserCheck,
  AlertCircle,
  RefreshCw,
  Plus,
  ArrowRightLeft,
  BarChart3,
  CalendarCheck,
  Award,
  Layers,
} from 'lucide-react';

export const StudentDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [student, setStudent] = useState<Student | null>(null);
  const [attendanceSummary, setAttendanceSummary] = useState<AttendanceSummary | null>(null);
  const [examResults, setExamResults] = useState<StudentExamResult[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [classes, setClasses] = useState<ClassEntity[]>([]);

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Modals state
  const [isEditModalOpen, setIsEditModalOpen] = useState<boolean>(false);
  const [isStatusDialogOpen, setIsStatusDialogOpen] = useState<boolean>(false);
  const [isEnrollModalOpen, setIsEnrollModalOpen] = useState<boolean>(false);
  const [isTransferModalOpen, setIsTransferModalOpen] = useState<boolean>(false);
  const [selectedResultModal, setSelectedResultModal] = useState<StudentExamResult | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // Load supporting academic data for enroll/transfer modals
  useEffect(() => {
    Promise.all([
      academicService.getCourses({ status: 'active', limit: 100 }),
      academicService.getClasses({ status: 'active', limit: 100 }),
    ]).then(([courseRes, classRes]) => {
      setCourses(courseRes.courses);
      setClasses(classRes.classes);
    }).catch(() => {});
  }, []);

  const fetchStudentData = useCallback(async () => {
    if (!id || isNaN(Number(id))) {
      setErrorMessage('Invalid student identifier');
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);
    try {
      const studentId = Number(id);
      const [studentData, attendanceData, resultsData] = await Promise.all([
        studentService.getStudentById(studentId),
        attendanceService.getSummary({ studentId }).catch(() => null),
        resultService.getStudentResults(studentId).catch(() => ({ results: [] as StudentExamResult[], result: undefined })),
      ]);

      setStudent(studentData);
      setAttendanceSummary(attendanceData);
      setExamResults(resultsData.results || (resultsData.result ? [resultsData.result] : []));
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to retrieve student details');
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchStudentData();
  }, [fetchStudentData]);

  const handleEditSubmit = async (formData: UpdateStudentInput) => {
    if (!student) return;
    setIsSubmitting(true);
    try {
      const updated = await studentService.updateStudent(student.id, formData);
      setStudent(updated);
      setIsEditModalOpen(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmStatusChange = async () => {
    if (!student) return;
    setIsSubmitting(true);
    try {
      const nextStatus = student.status === 'active' ? 'inactive' : 'active';
      const updated = await studentService.updateStudentStatus(student.id, nextStatus);
      setStudent(updated);
      setIsStatusDialogOpen(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEnrollSubmit = async (formData: CreateEnrollmentInput) => {
    setIsSubmitting(true);
    try {
      await enrollmentService.createEnrollment(formData);
      setIsEnrollModalOpen(false);
      fetchStudentData();
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleTransferSubmit = async (formData: TransferEnrollmentInput) => {
    if (!student?.active_enrollment) return;
    setIsSubmitting(true);
    try {
      await enrollmentService.transferStudent(student.active_enrollment.id, formData);
      setIsTransferModalOpen(false);
      fetchStudentData();
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <AdminLayout title="Student Dossier">
        <div className="bg-white border border-slate-200 rounded-xl p-16 flex flex-col items-center justify-center space-y-3 shadow-sm">
          <RefreshCw className="w-6 h-6 text-teal-600 animate-spin" />
          <p className="text-xs font-semibold text-slate-600">Loading student record...</p>
        </div>
      </AdminLayout>
    );
  }

  if (errorMessage || !student) {
    return (
      <AdminLayout title="Student Dossier">
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center space-y-4 shadow-sm">
          <AlertCircle className="w-10 h-10 text-rose-500 mx-auto" />
          <h3 className="text-base font-bold text-slate-800">Student Profile Not Found</h3>
          <p className="text-xs text-slate-500">{errorMessage || 'The requested student record does not exist.'}</p>
          <button
            onClick={() => navigate('/admin/students')}
            className="btn-primary"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Directory</span>
          </button>
        </div>
      </AdminLayout>
    );
  }

  const isActive = student.status === 'active';
  const activeEnrollment = student.active_enrollment;
  const pastEnrollments = student.enrollment_history?.filter((e) => e.status !== 'active') || [];

  return (
    <AdminLayout title={`Student - ${student.full_name}`}>
      <div className="space-y-6">
        
        {/* Navigation Breadcrumb */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => navigate('/admin/students')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-teal-700 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Student Directory</span>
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
                {student.full_name.slice(0, 2).toUpperCase()}
              </div>

              <div className="space-y-1">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h1 className="text-xl font-bold text-slate-900">{student.full_name}</h1>
                  <StatusBadge status={student.status} size="sm" />
                </div>
                <div className="flex items-center gap-3 text-xs text-slate-500 font-mono flex-wrap">
                  <span className="font-bold text-teal-700">{student.student_number}</span>
                  <span>&bull;</span>
                  <span className="capitalize">{student.gender || 'Not specified'}</span>
                  <span>&bull;</span>
                  <span>Admitted: {student.admission_date}</span>
                </div>
              </div>
            </div>

            {activeEnrollment ? (
              <div className="bg-teal-50/70 border border-teal-200/80 rounded-xl p-3 text-right">
                <span className="text-[10px] font-bold text-teal-800 uppercase tracking-wider block font-mono">Current Class</span>
                <span className="font-bold text-slate-900 text-sm block">{activeEnrollment.class?.name}</span>
                <span className="text-[11px] text-slate-500 block">
                  Div {activeEnrollment.class?.division} &bull; {activeEnrollment.course?.name || 'General Program'}
                </span>
              </div>
            ) : (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-center sm:text-right">
                <span className="text-[10px] font-bold text-amber-700 uppercase tracking-wider block font-mono">Status</span>
                <span className="font-bold text-amber-800 text-xs block">No Active Class Enrollment</span>
                <button
                  onClick={() => setIsEnrollModalOpen(true)}
                  className="mt-1 text-[11px] text-teal-700 font-bold hover:underline"
                >
                  + Enroll in a Class
                </button>
              </div>
            )}
          </div>

          {/* Contact Details Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-4 border-t border-slate-100 text-xs">
            <div className="flex items-center gap-2.5 text-slate-600">
              <Mail className="w-4 h-4 text-slate-400 shrink-0" />
              <span className="font-mono text-[11px] truncate">{student.email}</span>
            </div>
            <div className="flex items-center gap-2.5 text-slate-600">
              <Phone className="w-4 h-4 text-slate-400 shrink-0" />
              <span className="font-mono text-[11px]">{student.phone || 'No phone recorded'}</span>
            </div>
            <div className="flex items-center gap-2.5 text-slate-600">
              <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
              <span>DOB: {student.date_of_birth || 'Not recorded'}</span>
            </div>
            <div className="flex items-center gap-2.5 text-slate-600">
              <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
              <span className="truncate">{student.address || 'No address registered'}</span>
            </div>
          </div>
        </div>

        {/* Attendance Summary Strip */}
        {attendanceSummary && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center shrink-0 border border-teal-200/80">
                <CalendarCheck className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider font-mono">Attendance Rate</div>
                <div className="text-xl font-black text-slate-900 font-mono">{attendanceSummary.percentage}%</div>
                <div className="text-[10px] text-slate-400">{attendanceSummary.total} Total Sessions</div>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0 border border-emerald-200/80">
                <BarChart3 className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider font-mono">Present Days</div>
                <div className="text-xl font-black text-emerald-800 font-mono">{attendanceSummary.present}</div>
                <div className="text-[10px] text-emerald-600 font-semibold">Active Presence</div>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-rose-50 text-rose-700 flex items-center justify-center shrink-0 border border-rose-200/80">
                <BarChart3 className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider font-mono">Absent Days</div>
                <div className="text-xl font-black text-rose-800 font-mono">{attendanceSummary.absent}</div>
                <div className="text-[10px] text-rose-600 font-semibold">Unexcused Absences</div>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center shrink-0 border border-amber-200/80">
                <BarChart3 className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider font-mono">Late Arrivals</div>
                <div className="text-xl font-black text-amber-800 font-mono">{attendanceSummary.late}</div>
                <div className="text-[10px] text-amber-600 font-semibold">Recorded Tardy</div>
              </div>
            </div>
          </div>
        )}

        {/* Two-Column Section: Enrollments & Exam Results */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Column 1: Academic Enrollment Timeline */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-teal-700" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 font-mono">
                  Enrollment History
                </h3>
              </div>

              {!activeEnrollment && (
                <button
                  onClick={() => setIsEnrollModalOpen(true)}
                  className="btn-primary py-1 px-2.5 text-xs"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Enroll</span>
                </button>
              )}
            </div>

            {activeEnrollment && (
              <div className="p-4 bg-teal-50/50 border border-teal-200/80 rounded-xl space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-teal-800 uppercase tracking-wider font-mono">Active Enrollment</span>
                  <button
                    onClick={() => setIsTransferModalOpen(true)}
                    className="inline-flex items-center gap-1 text-xs text-teal-700 hover:text-teal-900 font-bold"
                  >
                    <ArrowRightLeft className="w-3 h-3" />
                    <span>Transfer Class</span>
                  </button>
                </div>
                <div className="font-bold text-slate-900 text-sm">{activeEnrollment.class?.name}</div>
                <div className="text-xs text-slate-600">
                  {activeEnrollment.course?.name || 'Academic Program'} &bull; Academic Term: {activeEnrollment.academicYear}
                </div>
                <div className="text-[11px] text-slate-400 font-mono">
                  Enrolled on: {activeEnrollment.enrollmentDate}
                </div>
              </div>
            )}

            {pastEnrollments.length > 0 && (
              <div className="space-y-2 pt-2">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider font-mono block">Past Academic Terms</span>
                <div className="space-y-2">
                  {pastEnrollments.map((enr) => (
                    <div key={enr.id} className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs space-y-1">
                      <div className="flex items-center justify-between font-bold text-slate-800">
                        <span>{enr.class?.name}</span>
                        <StatusBadge status={enr.status} size="sm" />
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {enr.course?.name || 'Academic Program'} ({enr.academicYear})
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Column 2: Examination Results */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Award className="w-4 h-4 text-teal-700" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 font-mono">
                  Examination Performance
                </h3>
              </div>
            </div>

            {examResults.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                No official examination records available for this student.
              </div>
            ) : (
              <div className="space-y-3">
                {examResults.map((res) => (
                  <div
                    key={res.exam.id}
                    className="p-3.5 bg-slate-50 hover:bg-teal-50/30 border border-slate-200 rounded-xl transition-colors cursor-pointer space-y-2"
                    onClick={() => setSelectedResultModal(res)}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-bold text-slate-900 text-xs">{res.exam.name}</div>
                        <div className="text-[10px] text-slate-500 font-mono">{res.exam.academicYear} &bull; {res.exam.class.name}</div>
                      </div>
                      <StatusBadge status={res.exam.status} size="sm" />
                    </div>

                    <div className="flex items-center justify-between pt-1 border-t border-slate-200/60 text-xs">
                      <div className="font-mono text-[11px] text-slate-600">
                        Score: <strong className="text-slate-900">{res.summary.totalMarks}/{res.summary.maxMarks}</strong>
                      </div>
                      <div className="font-mono font-bold text-teal-700 text-xs">
                        {res.summary.percentage}% (Grade: {res.summary.grade})
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

      </div>

      {/* Modals & Dialogs */}
      {isEditModalOpen && (
        <StudentModal
          isOpen={isEditModalOpen}
          student={student}
          onClose={() => setIsEditModalOpen(false)}
          onSubmit={handleEditSubmit}
          isLoading={isSubmitting}
        />
      )}

      {isStatusDialogOpen && (
        <StudentStatusDialog
          isOpen={isStatusDialogOpen}
          student={student}
          targetStatus={isActive ? 'inactive' : 'active'}
          onClose={() => setIsStatusDialogOpen(false)}
          onConfirm={handleConfirmStatusChange}
          isLoading={isSubmitting}
        />
      )}

      {isEnrollModalOpen && (
        <EnrollModal
          isOpen={isEnrollModalOpen}
          courses={courses}
          classes={classes}
          preSelectedStudent={student}
          onClose={() => setIsEnrollModalOpen(false)}
          onSubmit={handleEnrollSubmit}
          isLoading={isSubmitting}
        />
      )}

      {isTransferModalOpen && student.active_enrollment && (
        <TransferModal
          isOpen={isTransferModalOpen}
          enrollment={student.active_enrollment}
          courses={courses}
          classes={classes}
          onClose={() => setIsTransferModalOpen(false)}
          onSubmit={handleTransferSubmit}
          isLoading={isSubmitting}
        />
      )}

      {selectedResultModal && (
        <StudentResultModal
          isOpen={Boolean(selectedResultModal)}
          onClose={() => setSelectedResultModal(null)}
          result={selectedResultModal}
        />
      )}
    </AdminLayout>
  );
};

export default StudentDetailsPage;
