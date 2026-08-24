import React, { useState, useEffect, useCallback } from 'react';
import AdminLayout from '../../layouts/AdminLayout';
import PageHeader from '../../components/common/PageHeader';
import FilterToolbar from '../../components/common/FilterToolbar';
import { reportService } from '../../services/report.service';
import { academicService } from '../../services/academic.service';
import { Course, ClassEntity, Subject } from '../../types/academic';
import { ConsolidatedReportsSummary, ReportFilters } from '../../types/report';
import {
  BarChart3,
  Users,
  CalendarCheck,
  Award,
  Building2,
  BookOpen,
  School,
  FileText,
  UserCheck,
  Download,
  RefreshCw,
  AlertCircle,
} from 'lucide-react';

export const ReportsPage: React.FC = () => {
  const [summary, setSummary] = useState<ConsolidatedReportsSummary | null>(null);
  const [courses, setCourses] = useState<Course[]>([]);
  const [classes, setClasses] = useState<ClassEntity[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);

  // Filters state
  const [selectedAcademicYear, setSelectedAcademicYear] = useState<string>('');
  const [selectedCourseId, setSelectedCourseId] = useState<string>('');
  const [selectedClassId, setSelectedClassId] = useState<string>('');
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>('');

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isExporting, setIsExporting] = useState<'students' | 'attendance' | 'exams' | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Load supporting academic filter entities
  useEffect(() => {
    Promise.all([
      academicService.getCourses({ status: 'active', limit: 100 }),
      academicService.getClasses({ status: 'active', limit: 100 }),
      academicService.getSubjects({ status: 'active', limit: 100 }),
    ]).then(([courseRes, classRes, subRes]) => {
      setCourses(courseRes.courses);
      setClasses(classRes.classes);
      setSubjects(subRes.subjects);
    }).catch(() => {});
  }, []);

  const fetchReports = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const filters: ReportFilters = {
        academicYear: selectedAcademicYear || undefined,
        courseId: selectedCourseId ? Number(selectedCourseId) : undefined,
        classId: selectedClassId ? Number(selectedClassId) : undefined,
        subjectId: selectedSubjectId ? Number(selectedSubjectId) : undefined,
      };

      const data = await reportService.getSummary(filters);
      setSummary(data);
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to aggregate institutional report metrics');
    } finally {
      setIsLoading(false);
    }
  }, [selectedAcademicYear, selectedCourseId, selectedClassId, selectedSubjectId]);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  // CSV Export Handlers
  const handleExportStudents = async () => {
    setIsExporting('students');
    try {
      await reportService.exportStudentsCsv();
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to export students CSV');
    } finally {
      setIsExporting(null);
    }
  };

  const handleExportAttendance = async () => {
    setIsExporting('attendance');
    try {
      const filters: ReportFilters = {
        classId: selectedClassId ? Number(selectedClassId) : undefined,
        subjectId: selectedSubjectId ? Number(selectedSubjectId) : undefined,
      };
      await reportService.exportAttendanceCsv(filters);
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to export attendance CSV');
    } finally {
      setIsExporting(null);
    }
  };

  const handleExportExams = async () => {
    setIsExporting('exams');
    try {
      const filters: ReportFilters = {
        academicYear: selectedAcademicYear || undefined,
        classId: selectedClassId ? Number(selectedClassId) : undefined,
      };
      await reportService.exportExamsCsv(filters);
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to export exam results CSV');
    } finally {
      setIsExporting(null);
    }
  };

  const activeFilterCount = [selectedAcademicYear, selectedCourseId, selectedClassId, selectedSubjectId].filter(Boolean).length;

  return (
    <AdminLayout title="Reports & Analytics">
      <div className="space-y-6">
        
        {/* Page Header */}
        <PageHeader
          eyebrow="ANALYTICS & EXPORTS"
          title="Institutional Reports & Analytics"
          description="Consolidated reporting for student enrollment, attendance rates, exam score distribution, and CSV export tools."
          icon={BarChart3}
          actions={
            <button
              onClick={() => fetchReports()}
              className="btn-secondary"
              title="Refresh reports"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              <span>Refresh Metrics</span>
            </button>
          }
        />

        {/* Global Filter Toolbar */}
        <FilterToolbar
          activeFilterCount={activeFilterCount}
          onClearFilters={() => {
            setSelectedAcademicYear('');
            setSelectedCourseId('');
            setSelectedClassId('');
            setSelectedSubjectId('');
          }}
          filters={
            <>
              <select
                value={selectedAcademicYear}
                onChange={(e) => setSelectedAcademicYear(e.target.value)}
                className="text-xs px-2.5 py-2 bg-white border border-slate-300 rounded-lg text-slate-800 focus:bg-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500"
                aria-label="Filter by academic year"
              >
                <option value="">All Academic Years</option>
                <option value="2026-27">2026-27 (Current)</option>
                <option value="2025-26">2025-26</option>
                <option value="2024-25">2024-25</option>
              </select>

              <select
                value={selectedCourseId}
                onChange={(e) => setSelectedCourseId(e.target.value)}
                className="text-xs px-2.5 py-2 bg-white border border-slate-300 rounded-lg text-slate-800 focus:bg-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500"
                aria-label="Filter by course"
              >
                <option value="">All Courses</option>
                {courses.map((co) => (
                  <option key={co.id} value={co.id}>
                    {co.code} - {co.name}
                  </option>
                ))}
              </select>

              <select
                value={selectedClassId}
                onChange={(e) => setSelectedClassId(e.target.value)}
                className="text-xs px-2.5 py-2 bg-white border border-slate-300 rounded-lg text-slate-800 focus:bg-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500"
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
                value={selectedSubjectId}
                onChange={(e) => setSelectedSubjectId(e.target.value)}
                className="text-xs px-2.5 py-2 bg-white border border-slate-300 rounded-lg text-slate-800 focus:bg-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500"
                aria-label="Filter by subject"
              >
                <option value="">All Subjects</option>
                {subjects.map((sub) => (
                  <option key={sub.id} value={sub.id}>
                    {sub.code} - {sub.name}
                  </option>
                ))}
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
              onClick={() => fetchReports()}
              className="px-2.5 py-1 bg-rose-100 hover:bg-rose-200 font-bold rounded-lg"
            >
              Retry
            </button>
          </div>
        )}

        {isLoading ? (
          <div className="p-16 text-center text-xs text-slate-500 bg-white border border-slate-200 rounded-xl flex items-center justify-center gap-2 shadow-sm">
            <RefreshCw className="w-4 h-4 animate-spin text-teal-600" />
            <span>Aggregating institutional metrics...</span>
          </div>
        ) : summary ? (
          <div className="space-y-6">
            
            {/* 1. Student Statistics Section */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center shrink-0 border border-teal-200/80">
                    <Users className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">1. Student Enrollment Metrics</h3>
                    <p className="text-xs text-slate-500">Registered cohorts, active standing, and gender demographics</p>
                  </div>
                </div>

                <button
                  onClick={handleExportStudents}
                  disabled={Boolean(isExporting)}
                  className="btn-secondary py-1.5 px-3 text-xs"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{isExporting === 'students' ? 'Exporting...' : 'Export Students CSV'}</span>
                </button>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider font-mono">Total Registered</span>
                  <div className="text-xl font-black text-slate-900 font-mono">{summary.studentStats.totalStudents}</div>
                  <div className="text-[10px] text-slate-400">All registered profiles</div>
                </div>

                <div className="p-3.5 bg-emerald-50/60 border border-emerald-200/80 rounded-xl space-y-1">
                  <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider font-mono">Active Students</span>
                  <div className="text-xl font-black text-emerald-800 font-mono">{summary.studentStats.activeStudents}</div>
                  <div className="text-[10px] text-emerald-600 font-semibold">Currently enrolled & active</div>
                </div>

                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider font-mono">Inactive Students</span>
                  <div className="text-xl font-black text-slate-600 font-mono">{summary.studentStats.inactiveStudents}</div>
                  <div className="text-[10px] text-slate-400">Deactivated or suspended</div>
                </div>

                <div className="p-3.5 bg-teal-50/60 border border-teal-200/80 rounded-xl space-y-1">
                  <span className="text-[10px] font-bold text-teal-800 uppercase tracking-wider font-mono">Demographics</span>
                  <div className="text-xs font-bold text-teal-950 pt-0.5 font-mono">
                    M: {summary.studentStats.genderBreakdown.male} &bull; F: {summary.studentStats.genderBreakdown.female}
                  </div>
                  <div className="text-[10px] text-teal-700">Other: {summary.studentStats.genderBreakdown.other}</div>
                </div>
              </div>
            </div>

            {/* 2. Attendance Report Section */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0 border border-emerald-200/80">
                    <CalendarCheck className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">2. Attendance Standing & Sessions</h3>
                    <p className="text-xs text-slate-500">Aggregate session attendance metrics and subject-wise breakdowns</p>
                  </div>
                </div>

                <button
                  onClick={handleExportAttendance}
                  disabled={Boolean(isExporting)}
                  className="btn-secondary py-1.5 px-3 text-xs"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{isExporting === 'attendance' ? 'Exporting...' : 'Export Attendance CSV'}</span>
                </button>
              </div>

              {/* Attendance Metric Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="p-3.5 bg-teal-50/50 border border-teal-200/80 rounded-xl space-y-1">
                  <span className="text-[10px] font-bold text-teal-800 uppercase tracking-wider font-mono">Overall Rate</span>
                  <div className="text-xl font-black text-teal-900 font-mono">{summary.attendanceReport.overallPercentage}%</div>
                  <div className="text-[10px] text-teal-700 font-semibold">Institution average</div>
                </div>

                <div className="p-3.5 bg-emerald-50/50 border border-emerald-200/80 rounded-xl space-y-1">
                  <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider font-mono">Present Count</span>
                  <div className="text-xl font-black text-emerald-800 font-mono">{summary.attendanceReport.presentCount}</div>
                  <div className="text-[10px] text-emerald-600">On-time attendances</div>
                </div>

                <div className="p-3.5 bg-rose-50/50 border border-rose-200/80 rounded-xl space-y-1">
                  <span className="text-[10px] font-bold text-rose-700 uppercase tracking-wider font-mono">Absences</span>
                  <div className="text-xl font-black text-rose-800 font-mono">{summary.attendanceReport.absentCount}</div>
                  <div className="text-[10px] text-rose-600">Unexcused absences</div>
                </div>

                <div className="p-3.5 bg-amber-50/50 border border-amber-200/80 rounded-xl space-y-1">
                  <span className="text-[10px] font-bold text-amber-700 uppercase tracking-wider font-mono">Late Arrivals</span>
                  <div className="text-xl font-black text-amber-800 font-mono">{summary.attendanceReport.lateCount}</div>
                  <div className="text-[10px] text-amber-600">Late session entries</div>
                </div>
              </div>

              {/* Subject Breakdown Table */}
              <div className="space-y-2 pt-2">
                <h4 className="text-[11px] font-bold text-slate-700 uppercase tracking-wider font-mono">
                  Subject-Wise Attendance Table ({summary.attendanceReport.subjectBreakdown.length} Subjects)
                </h4>
                {summary.attendanceReport.subjectBreakdown.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                    No attendance records match the selected filter parameters.
                  </div>
                ) : (
                  <div className="overflow-x-auto border border-slate-200 rounded-xl">
                    <table className="sms-table">
                      <thead>
                        <tr>
                          <th className="py-2.5 px-3">Subject Name</th>
                          <th className="py-2.5 px-3">Code</th>
                          <th className="py-2.5 px-3 text-center">Sessions</th>
                          <th className="py-2.5 px-3 text-center">Present</th>
                          <th className="py-2.5 px-3 text-center">Absent</th>
                          <th className="py-2.5 px-3 text-center">Late</th>
                          <th className="py-2.5 px-3 text-right">Rate</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {summary.attendanceReport.subjectBreakdown.map((s) => (
                          <tr key={s.subjectId} className="hover:bg-slate-50/80 transition-colors">
                            <td className="py-2.5 px-3 font-bold text-slate-900">{s.subjectName}</td>
                            <td className="py-2.5 px-3 font-mono text-[11px] text-slate-500">{s.subjectCode}</td>
                            <td className="py-2.5 px-3 text-center font-mono">{s.totalSessions}</td>
                            <td className="py-2.5 px-3 text-center font-mono text-emerald-800 font-bold">{s.presentCount}</td>
                            <td className="py-2.5 px-3 text-center font-mono text-rose-800">{s.absentCount}</td>
                            <td className="py-2.5 px-3 text-center font-mono text-amber-800">{s.lateCount}</td>
                            <td className="py-2.5 px-3 text-right">
                              <span
                                className={`px-2 py-0.5 rounded-md font-mono text-[10px] font-bold ${
                                  s.attendanceRate >= 75
                                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200/80'
                                    : s.attendanceRate >= 60
                                    ? 'bg-amber-50 text-amber-800 border border-amber-200/80'
                                    : 'bg-rose-50 text-rose-800 border border-rose-200/80'
                                }`}
                              >
                                {s.attendanceRate}%
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>

            {/* 3. Examination Report Section */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center shrink-0 border border-teal-200/80">
                    <Award className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">3. Examination Performance & Results</h3>
                    <p className="text-xs text-slate-500">Evaluated marks, average percentages, and pass/fail distributions</p>
                  </div>
                </div>

                <button
                  onClick={handleExportExams}
                  disabled={Boolean(isExporting)}
                  className="btn-secondary py-1.5 px-3 text-xs"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{isExporting === 'exams' ? 'Exporting...' : 'Export Exam Results CSV'}</span>
                </button>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider font-mono">Total Exams</span>
                  <div className="text-xl font-black text-slate-900 font-mono">{summary.examReport.totalExams}</div>
                  <div className="text-[10px] text-slate-400">Published: {summary.examReport.publishedExams}</div>
                </div>

                <div className="p-3.5 bg-emerald-50/50 border border-emerald-200/80 rounded-xl space-y-1">
                  <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider font-mono">Students Passed</span>
                  <div className="text-xl font-black text-emerald-800 font-mono">{summary.examReport.studentsPassed}</div>
                  <div className="text-[10px] text-emerald-600 font-semibold">Pass Rate: {summary.examReport.passPercentage}%</div>
                </div>

                <div className="p-3.5 bg-rose-50/50 border border-rose-200/80 rounded-xl space-y-1">
                  <span className="text-[10px] font-bold text-rose-700 uppercase tracking-wider font-mono">Students Failed</span>
                  <div className="text-xl font-black text-rose-800 font-mono">{summary.examReport.studentsFailed}</div>
                  <div className="text-[10px] text-rose-600">Need improvement</div>
                </div>

                <div className="p-3.5 bg-teal-50/50 border border-teal-200/80 rounded-xl space-y-1">
                  <span className="text-[10px] font-bold text-teal-800 uppercase tracking-wider font-mono">Average Score</span>
                  <div className="text-xl font-black text-teal-900 font-mono">{summary.examReport.averagePercentage}%</div>
                  <div className="text-[10px] text-teal-700">Across evaluated subjects</div>
                </div>
              </div>
            </div>

            {/* 4. Academic Structure Inventory */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
              <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
                <div className="w-9 h-9 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center shrink-0 border border-slate-200">
                  <Building2 className="w-4.5 h-4.5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">4. Academic Structure Inventory</h3>
                  <p className="text-xs text-slate-500">Live counts of institutional entities and faculty roster</p>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl flex items-center gap-3">
                  <div className="p-2 bg-white border border-slate-200 rounded-lg text-slate-700">
                    <Building2 className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block font-mono">Departments</span>
                    <span className="text-lg font-bold text-slate-900 font-mono">{summary.academicStructure.departmentsCount}</span>
                  </div>
                </div>

                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl flex items-center gap-3">
                  <div className="p-2 bg-white border border-slate-200 rounded-lg text-slate-700">
                    <BookOpen className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block font-mono">Courses</span>
                    <span className="text-lg font-bold text-slate-900 font-mono">{summary.academicStructure.coursesCount}</span>
                  </div>
                </div>

                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl flex items-center gap-3">
                  <div className="p-2 bg-white border border-slate-200 rounded-lg text-slate-700">
                    <School className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block font-mono">Classes</span>
                    <span className="text-lg font-bold text-slate-900 font-mono">{summary.academicStructure.classesCount}</span>
                  </div>
                </div>

                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl flex items-center gap-3">
                  <div className="p-2 bg-white border border-slate-200 rounded-lg text-slate-700">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block font-mono">Subjects</span>
                    <span className="text-lg font-bold text-slate-900 font-mono">{summary.academicStructure.subjectsCount}</span>
                  </div>
                </div>

                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl flex items-center gap-3">
                  <div className="p-2 bg-white border border-slate-200 rounded-lg text-slate-700">
                    <UserCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block font-mono">Faculty</span>
                    <span className="text-lg font-bold text-slate-900 font-mono">{summary.academicStructure.teachersCount}</span>
                  </div>
                </div>
              </div>
            </div>

          </div>
        ) : null}

      </div>
    </AdminLayout>
  );
};

export default ReportsPage;
