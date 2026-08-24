export interface TeacherAssignment {
  id: number;
  teacher_id: number;
  subject_id: number;
  class_id: number;
  created_at: Date;
}

export interface TeacherAssignmentWithDetails extends TeacherAssignment {
  teacher_name: string;
  employee_number: string;
  teacher_email: string;
  subject_name: string;
  subject_code: string;
  subject_type: string;
  class_name: string;
  academic_year: string;
  semester: number;
  division: string;
  course_name: string;
  course_code: string;
}

export interface CreateTeacherAssignmentDTO {
  teacher_id: number;
  subject_id: number;
  class_id: number;
}

export interface TeacherAssignmentQueryOptions {
  teacher_id?: number;
  subject_id?: number;
  class_id?: number;
  search?: string;
}
