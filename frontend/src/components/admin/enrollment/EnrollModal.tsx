import React, { useState, useEffect } from 'react';
import { X, Loader2, AlertCircle, UserPlus, Search } from 'lucide-react';
import { CreateEnrollmentInput } from '../../../types/enrollment';
import { Course, ClassEntity } from '../../../types/academic';
import { Student } from '../../../types/student';
import { studentService } from '../../../services/student.service';

interface EnrollModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CreateEnrollmentInput) => Promise<void>;
  courses: Course[];
  classes: ClassEntity[];
  preSelectedStudent?: Student | null;
  isLoading: boolean;
}

export const EnrollModal: React.FC<EnrollModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  courses,
  classes,
  preSelectedStudent,
  isLoading,
}) => {
  const [studentSearch, setStudentSearch] = useState('');
  const [searchResults, setSearchResults] = useState<Student[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [isSearchingStudents, setIsSearchingStudents] = useState(false);

  const [selectedCourseId, setSelectedCourseId] = useState<string>('');
  const [selectedClassId, setSelectedClassId] = useState<string>('');
  const [academicYear, setAcademicYear] = useState<string>('2026-27');
  const [enrollmentDate, setEnrollmentDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  const [formError, setFormError] = useState<string | null>(null);

  // Initialize or reset form
  useEffect(() => {
    if (preSelectedStudent) {
      setSelectedStudent(preSelectedStudent);
      setStudentSearch(preSelectedStudent.full_name);
    } else {
      setSelectedStudent(null);
      setStudentSearch('');
      setSearchResults([]);
    }

    if (courses.length > 0) {
      setSelectedCourseId(courses[0].id.toString());
    } else {
      setSelectedCourseId('');
    }

    setSelectedClassId('');
    setAcademicYear('2026-27');
    setEnrollmentDate(new Date().toISOString().split('T')[0]);
    setFormError(null);
  }, [isOpen, preSelectedStudent, courses]);

  // Dependent class selection when course changes
  const filteredClasses = classes.filter(
    (c) => c.status === 'active' && (!selectedCourseId || c.course_id === Number(selectedCourseId))
  );

  useEffect(() => {
    if (filteredClasses.length > 0) {
      setSelectedClassId(filteredClasses[0].id.toString());
    } else {
      setSelectedClassId('');
    }
  }, [selectedCourseId, classes]);

  // Debounced student search
  useEffect(() => {
    if (preSelectedStudent) return;
    if (!studentSearch.trim() || studentSearch.length < 2) {
      setSearchResults([]);
      return;
    }

    const handler = setTimeout(async () => {
      setIsSearchingStudents(true);
      try {
        const res = await studentService.getStudents({
          search: studentSearch,
          status: 'active',
          limit: 8,
        });
        setSearchResults(res.students);
      } catch {
        setSearchResults([]);
      } finally {
        setIsSearchingStudents(false);
      }
    }, 300);

    return () => clearTimeout(handler);
  }, [studentSearch, preSelectedStudent]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!selectedStudent) {
      setFormError('Please search and select an active student to enroll.');
      return;
    }
    if (!selectedCourseId) {
      setFormError('Please select an academic course.');
      return;
    }
    if (!selectedClassId) {
      setFormError('Please select an active class division under this course.');
      return;
    }
    if (!academicYear.trim()) {
      setFormError('Academic year is required.');
      return;
    }
    if (!enrollmentDate) {
      setFormError('Enrollment date is required.');
      return;
    }

    try {
      await onSubmit({
        studentId: selectedStudent.id,
        classId: Number(selectedClassId),
        academicYear: academicYear.trim(),
        enrollmentDate,
        status: 'active',
      });
    } catch (err: any) {
      setFormError(err?.message || 'Failed to complete enrollment');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full shadow-xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100">
              <UserPlus className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Enroll Student</h3>
              <p className="text-xs text-slate-500">
                Assign an active student to an academic class division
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

        {/* Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {formError && (
            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{formError}</span>
            </div>
          )}

          {/* Student Selector */}
          <div className="space-y-1 relative">
            <label className="block text-xs font-semibold text-slate-700">
              Student <span className="text-rose-500">*</span>
            </label>
            {preSelectedStudent ? (
              <div className="p-2.5 bg-slate-100 border border-slate-200 rounded-xl text-xs flex items-center justify-between">
                <div>
                  <div className="font-semibold text-slate-900">{preSelectedStudent.full_name}</div>
                  <div className="text-[11px] text-slate-500 font-mono">
                    {preSelectedStudent.student_number} &bull; {preSelectedStudent.email}
                  </div>
                </div>
                <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-md text-[10px] font-semibold">
                  Selected
                </span>
              </div>
            ) : (
              <div>
                <div className="relative">
                  <input
                    type="text"
                    value={studentSearch}
                    onChange={(e) => {
                      setStudentSearch(e.target.value);
                      if (selectedStudent && e.target.value !== selectedStudent.full_name) {
                        setSelectedStudent(null);
                      }
                    }}
                    placeholder="Search by student name, number, or email..."
                    className="w-full pl-8 pr-8 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    disabled={isLoading}
                  />
                  <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-slate-400">
                    <Search className="w-3.5 h-3.5" />
                  </div>
                  {isSearchingStudents && (
                    <div className="absolute inset-y-0 right-0 pr-2.5 flex items-center">
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-slate-400" />
                    </div>
                  )}
                </div>

                {/* Dropdown search results */}
                {searchResults.length > 0 && !selectedStudent && (
                  <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-slate-200 rounded-xl shadow-lg z-20 max-h-48 overflow-y-auto divide-y divide-slate-100">
                    {searchResults.map((stu) => (
                      <button
                        key={stu.id}
                        type="button"
                        onClick={() => {
                          setSelectedStudent(stu);
                          setStudentSearch(stu.full_name);
                          setSearchResults([]);
                        }}
                        className="w-full p-2 text-left hover:bg-slate-50 flex items-center justify-between text-xs transition-colors"
                      >
                        <div>
                          <div className="font-semibold text-slate-900">{stu.full_name}</div>
                          <div className="text-[11px] text-slate-400 font-mono">{stu.student_number} &bull; {stu.email}</div>
                        </div>
                        {stu.active_class_name && (
                          <span className="text-[10px] text-amber-600 font-medium bg-amber-50 px-1.5 py-0.5 rounded">
                            {stu.active_class_name}
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Course Selector */}
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-700">
              Academic Course / Program <span className="text-rose-500">*</span>
            </label>
            <select
              value={selectedCourseId}
              onChange={(e) => setSelectedCourseId(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              disabled={isLoading}
            >
              <option value="">Select Course</option>
              {courses
                .filter((c) => c.status === 'active')
                .map((course) => (
                  <option key={course.id} value={course.id}>
                    {course.name} ({course.code})
                  </option>
                ))}
            </select>
          </div>

          {/* Dependent Class Selector */}
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-700">
              Class Division <span className="text-rose-500">*</span>
            </label>
            <select
              value={selectedClassId}
              onChange={(e) => setSelectedClassId(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              disabled={isLoading || filteredClasses.length === 0}
            >
              {filteredClasses.length === 0 ? (
                <option value="">No active classes in this course</option>
              ) : (
                filteredClasses.map((cl) => (
                  <option key={cl.id} value={cl.id}>
                    {cl.name} (Semester {cl.semester}, Division {cl.division}, {cl.academic_year})
                  </option>
                ))
              )}
            </select>
          </div>

          {/* Academic Year & Enrollment Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">
                Academic Year <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={academicYear}
                onChange={(e) => setAcademicYear(e.target.value)}
                placeholder="2026-27"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono"
                disabled={isLoading}
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">
                Enrollment Date <span className="text-rose-500">*</span>
              </label>
              <input
                type="date"
                value={enrollmentDate}
                onChange={(e) => setEnrollmentDate(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono"
                disabled={isLoading}
              />
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading || !selectedStudent || !selectedClassId}
              className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white text-xs font-semibold rounded-xl shadow-sm transition-colors flex items-center gap-2 disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Enrolling...</span>
                </>
              ) : (
                <span>Enroll Student</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EnrollModal;
