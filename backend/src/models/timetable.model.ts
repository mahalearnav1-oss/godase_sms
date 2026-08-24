import { RowDataPacket } from 'mysql2';

export type DayOfWeek =
  | 'Monday'
  | 'Tuesday'
  | 'Wednesday'
  | 'Thursday'
  | 'Friday'
  | 'Saturday'
  | 'Sunday';

export type TimetableStatus = 'active' | 'inactive';

export interface TimetableClassSummary {
  id: number;
  name: string;
  division: string;
  semester: number;
  courseName?: string;
  courseCode?: string;
}

export interface TimetableSubjectSummary {
  id: number;
  name: string;
  code: string;
  credits: number;
  subjectType: string;
}

export interface TimetableTeacherSummary {
  id: number;
  employeeNumber: string;
  fullName: string;
  specialization?: string | null;
}

export interface TimetableSlot {
  id: number;
  class_id: number;
  subject_id: number;
  teacher_id: number;
  day_of_week: DayOfWeek;
  start_time: string; // HH:MM:SS or HH:MM
  end_time: string; // HH:MM:SS or HH:MM
  room: string;
  status: TimetableStatus;
  class?: TimetableClassSummary;
  subject?: TimetableSubjectSummary;
  teacher?: TimetableTeacherSummary;
  created_at: string;
  updated_at: string;
}

export interface TimetableSlotRow extends RowDataPacket {
  id: number;
  class_id: number;
  subject_id: number;
  teacher_id: number;
  day_of_week: DayOfWeek;
  start_time: string;
  end_time: string;
  room: string;
  status: TimetableStatus;
  created_at: string;
  updated_at: string;
  // Joined class
  class_name?: string;
  division?: string;
  semester?: number;
  course_name?: string;
  course_code?: string;
  // Joined subject
  subject_name?: string;
  subject_code?: string;
  credits?: number;
  subject_type?: string;
  // Joined teacher
  employee_number?: string;
  teacher_name?: string;
  specialization?: string | null;
}

export interface CreateTimetableInput {
  classId: number;
  subjectId: number;
  teacherId: number;
  dayOfWeek: DayOfWeek;
  startTime: string;
  endTime: string;
  room: string;
  status?: TimetableStatus;
}

export interface UpdateTimetableInput {
  classId?: number;
  subjectId?: number;
  teacherId?: number;
  dayOfWeek?: DayOfWeek;
  startTime?: string;
  endTime?: string;
  room?: string;
  status?: TimetableStatus;
}

export interface TimetableFilters {
  page?: number;
  limit?: number;
  classId?: number;
  teacherId?: number;
  subjectId?: number;
  day?: DayOfWeek;
  status?: TimetableStatus;
  search?: string;
}

export interface PaginatedTimetable {
  timetable: TimetableSlot[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
