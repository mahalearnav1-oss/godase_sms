import React, { useState, useEffect } from 'react';
import { X, Calendar, AlertCircle } from 'lucide-react';
import { DayOfWeek, TimetableSlot, CreateTimetableInput } from '../../../types/timetable';
import { ClassEntity, Subject } from '../../../types/academic';
import { academicService } from '../../../services/academic.service';

interface CreateTimetableModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (input: CreateTimetableInput) => Promise<void>;
  editSlot?: TimetableSlot | null;
  isLoading?: boolean;
}

const DAYS: DayOfWeek[] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export const CreateTimetableModal: React.FC<CreateTimetableModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  editSlot,
  isLoading = false,
}) => {
  // Form fields
  const [classId, setClassId] = useState<number | ''>('');
  const [subjectId, setSubjectId] = useState<number | ''>('');
  const [teacherId, setTeacherId] = useState<number | ''>('');
  const [dayOfWeek, setDayOfWeek] = useState<DayOfWeek>('Monday');
  const [startTime, setStartTime] = useState<string>('09:00');
  const [endTime, setEndTime] = useState<string>('10:00');
  const [room, setRoom] = useState<string>('');
  const [status, setStatus] = useState<'active' | 'inactive'>('active');

  // Metadata dropdown state
  const [classes, setClasses] = useState<ClassEntity[]>([]);
  const [allSubjects, setAllSubjects] = useState<Subject[]>([]);
  const [teacherAssignments, setTeacherAssignments] = useState<any[]>([]);
  const [isFetchingMetadata, setIsFetchingMetadata] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Filtered cascaded options
  const [availableSubjects, setAvailableSubjects] = useState<{ id: number; name: string; code: string }[]>([]);
  const [availableTeachers, setAvailableTeachers] = useState<{ id: number; name: string; empNo: string }[]>([]);

  useEffect(() => {
    if (!isOpen) return;

    const loadDropdownData = async () => {
      setIsFetchingMetadata(true);
      try {
        const [clsRes, subRes, assignRes] = await Promise.all([
          academicService.getClasses({ status: 'active', limit: 100 }),
          academicService.getSubjects({ status: 'active', limit: 100 }),
          academicService.getTeacherAssignments(),
        ]);
        setClasses(clsRes.classes);
        setAllSubjects(subRes.subjects);
        setTeacherAssignments(assignRes);
      } catch (err: any) {
        setErrorMessage('Failed to load classes and faculty assignments.');
      } finally {
        setIsFetchingMetadata(false);
      }
    };

    loadDropdownData();
  }, [isOpen]);

  // Populate edit fields
  useEffect(() => {
    if (editSlot) {
      setClassId(editSlot.class_id);
      setSubjectId(editSlot.subject_id);
      setTeacherId(editSlot.teacher_id);
      setDayOfWeek(editSlot.day_of_week);
      setStartTime(editSlot.start_time ? editSlot.start_time.slice(0, 5) : '09:00');
      setEndTime(editSlot.end_time ? editSlot.end_time.slice(0, 5) : '10:00');
      setRoom(editSlot.room || '');
      setStatus(editSlot.status);
    } else {
      setClassId('');
      setSubjectId('');
      setTeacherId('');
      setDayOfWeek('Monday');
      setStartTime('09:00');
      setEndTime('10:00');
      setRoom('');
      setStatus('active');
    }
    setErrorMessage(null);
  }, [editSlot, isOpen]);

  // Update available subjects when class changes
  useEffect(() => {
    if (!classId) {
      setAvailableSubjects([]);
      return;
    }

    // Match assigned subjects for this class from teacherAssignments
    const assignedSubIds = Array.from(
      new Set(
        teacherAssignments
          .filter((a) => a.class_id === Number(classId))
          .map((a) => a.subject_id)
      )
    );

    if (assignedSubIds.length > 0) {
      const filtered = allSubjects.filter((s) => assignedSubIds.includes(s.id));
      setAvailableSubjects(
        filtered.map((s) => ({ id: s.id, name: s.name, code: s.code }))
      );
    } else {
      // Fallback to all subjects if no assignments configured yet
      setAvailableSubjects(
        allSubjects.map((s) => ({ id: s.id, name: s.name, code: s.code }))
      );
    }
  }, [classId, teacherAssignments, allSubjects]);

  // Update available teachers when subject & class change
  useEffect(() => {
    if (!classId || !subjectId) {
      setAvailableTeachers([]);
      return;
    }

    const assignedTeachers = teacherAssignments
      .filter((a) => a.class_id === Number(classId) && a.subject_id === Number(subjectId))
      .map((a) => ({
        id: a.teacher_id,
        name: a.teacher_name || `Teacher #${a.teacher_id}`,
        empNo: a.employee_number || '',
      }));

    if (assignedTeachers.length > 0) {
      setAvailableTeachers(assignedTeachers);
      if (!editSlot && assignedTeachers.length === 1) {
        setTeacherId(assignedTeachers[0].id);
      }
    } else {
      // Allow selecting if teacher assignment exists globally for that subject
      const globalForSub = teacherAssignments
        .filter((a) => a.subject_id === Number(subjectId))
        .map((a) => ({
          id: a.teacher_id,
          name: a.teacher_name || `Teacher #${a.teacher_id}`,
          empNo: a.employee_number || '',
        }));
      setAvailableTeachers(globalForSub);
    }
  }, [classId, subjectId, teacherAssignments, editSlot]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!classId) {
      setErrorMessage('Please select a class.');
      return;
    }
    if (!subjectId) {
      setErrorMessage('Please select a subject.');
      return;
    }
    if (!teacherId) {
      setErrorMessage('Please select a faculty member.');
      return;
    }
    if (!startTime || !endTime) {
      setErrorMessage('Please provide both start and end time.');
      return;
    }
    if (startTime >= endTime) {
      setErrorMessage('Start time must be before end time.');
      return;
    }
    if (!room.trim()) {
      setErrorMessage('Please specify a classroom or hall room.');
      return;
    }

    try {
      await onSubmit({
        classId: Number(classId),
        subjectId: Number(subjectId),
        teacherId: Number(teacherId),
        dayOfWeek,
        startTime: startTime.length === 5 ? `${startTime}:00` : startTime,
        endTime: endTime.length === 5 ? `${endTime}:00` : endTime,
        room: room.trim(),
        status,
      });
      onClose();
    } catch (err: any) {
      setErrorMessage(err?.response?.data?.message || err?.message || 'Failed to schedule timetable slot.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden transform transition-all">
        
        {/* Modal Header */}
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-teal-50 text-teal-700 rounded-xl border border-teal-200/80">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                {editSlot ? 'Edit Timetable Slot' : 'Schedule Lecture Slot'}
              </h3>
              <p className="text-xs text-slate-500">
                Assign lecture day, time period, and lecture room.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-200 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          
          {errorMessage && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <div className="flex-1 font-medium leading-relaxed">{errorMessage}</div>
            </div>
          )}

          {/* Class Selector */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Class / Section <span className="text-rose-500">*</span>
            </label>
            <select
              value={classId}
              onChange={(e) => setClassId(e.target.value ? Number(e.target.value) : '')}
              disabled={isFetchingMetadata || isLoading}
              className="w-full text-xs px-3 py-2 bg-white border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-teal-500 focus:outline-hidden"
              required
            >
              <option value="">-- Select Academic Class --</option>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} (Div {c.division} &bull; Sem {c.semester})
                </option>
              ))}
            </select>
          </div>

          {/* Subject Selector (Cascaded) */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Subject <span className="text-rose-500">*</span>
            </label>
            <select
              value={subjectId}
              onChange={(e) => setSubjectId(e.target.value ? Number(e.target.value) : '')}
              disabled={!classId || availableSubjects.length === 0 || isLoading}
              className="w-full text-xs px-3 py-2 bg-white border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-teal-500 focus:outline-hidden disabled:opacity-50"
              required
            >
              <option value="">
                {!classId
                  ? 'First select a class'
                  : availableSubjects.length === 0
                  ? 'No subjects assigned to this class'
                  : '-- Select Subject --'}
              </option>
              {availableSubjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.code})
                </option>
              ))}
            </select>
          </div>

          {/* Teacher Selector (Cascaded) */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Assigned Faculty Member <span className="text-rose-500">*</span>
            </label>
            <select
              value={teacherId}
              onChange={(e) => setTeacherId(e.target.value ? Number(e.target.value) : '')}
              disabled={!subjectId || availableTeachers.length === 0 || isLoading}
              className="w-full text-xs px-3 py-2 bg-white border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-teal-500 focus:outline-hidden disabled:opacity-50"
              required
            >
              <option value="">
                {!subjectId
                  ? 'First select a subject'
                  : availableTeachers.length === 0
                  ? 'No teacher assigned to this subject'
                  : '-- Select Teacher --'}
              </option>
              {availableTeachers.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} ({t.empNo})
                </option>
              ))}
            </select>
          </div>

          {/* Day of Week */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Day of Week <span className="text-rose-500">*</span>
              </label>
              <select
                value={dayOfWeek}
                onChange={(e) => setDayOfWeek(e.target.value as DayOfWeek)}
                disabled={isLoading}
                className="w-full text-xs px-3 py-2 bg-white border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-teal-500 focus:outline-hidden"
                required
              >
                {DAYS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Lecture Room / Hall <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={room}
                onChange={(e) => setRoom(e.target.value)}
                placeholder="e.g. Room 204 or Lab B"
                disabled={isLoading}
                maxLength={50}
                className="w-full text-xs px-3 py-2 bg-white border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-teal-500 focus:outline-hidden font-mono"
                required
              />
            </div>
          </div>

          {/* Time Slot Range */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Start Time <span className="text-rose-500">*</span>
              </label>
              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                disabled={isLoading}
                className="w-full text-xs px-3 py-2 bg-white border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-teal-500 focus:outline-hidden font-mono"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                End Time <span className="text-rose-500">*</span>
              </label>
              <input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                disabled={isLoading}
                className="w-full text-xs px-3 py-2 bg-white border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-teal-500 focus:outline-hidden font-mono"
                required
              />
            </div>
          </div>

          {/* Status */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Slot Status
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as 'active' | 'inactive')}
              disabled={isLoading}
              className="w-full text-xs px-3 py-2 bg-white border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-teal-500 focus:outline-hidden"
            >
              <option value="active">Active (Scheduled)</option>
              <option value="inactive">Inactive (Suspended)</option>
            </select>
          </div>

          {/* Modal Footer */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading || isFetchingMetadata}
              className="btn-primary"
            >
              {isLoading && <span className="animate-spin text-sm">&bull;</span>}
              <span>{editSlot ? 'Update Slot' : 'Save Timetable Slot'}</span>
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};

export default CreateTimetableModal;
