export type AcademicStatus = 'active' | 'inactive';
export type SubjectType = 'theory' | 'practical' | 'elective';

// ==========================================
// Department Interfaces
// ==========================================
export interface Department {
  id: number;
  name: string;
  code: string;
  description: string | null;
  status: AcademicStatus;
  created_at: string;
  updated_at: string;
}

export interface CreateDepartmentInput {
  name: string;
  code: string;
  description?: string;
  status?: AcademicStatus;
}

export interface UpdateDepartmentInput {
  name?: string;
  code?: string;
  description?: string;
  status?: AcademicStatus;
}

export interface PaginatedDepartments {
  departments: Department[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// ==========================================
// Course Interfaces
// ==========================================
export interface Course {
  id: number;
  department_id: number;
  name: string;
  code: string;
  duration_years: number;
  description: string | null;
  status: AcademicStatus;
  created_at: string;
  updated_at: string;
  department_name?: string;
  department_code?: string;
}

export interface CreateCourseInput {
  department_id: number;
  name: string;
  code: string;
  duration_years: number;
  description?: string;
  status?: AcademicStatus;
}

export interface UpdateCourseInput {
  department_id?: number;
  name?: string;
  code?: string;
  duration_years?: number;
  description?: string;
  status?: AcademicStatus;
}

export interface PaginatedCourses {
  courses: Course[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// ==========================================
// Class Interfaces
// ==========================================
export interface ClassEntity {
  id: number;
  course_id: number;
  name: string;
  academic_year: string;
  semester: number;
  division: string;
  status: AcademicStatus;
  created_at: string;
  updated_at: string;
  course_name?: string;
  course_code?: string;
  department_id?: number;
  department_name?: string;
}

export interface CreateClassInput {
  course_id: number;
  name: string;
  academic_year: string;
  semester: number;
  division: string;
  status?: AcademicStatus;
}

export interface UpdateClassInput {
  course_id?: number;
  name?: string;
  academic_year?: string;
  semester?: number;
  division?: string;
  status?: AcademicStatus;
}

export interface PaginatedClasses {
  classes: ClassEntity[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// ==========================================
// Subject Interfaces
// ==========================================
export interface Subject {
  id: number;
  name: string;
  code: string;
  credits: number;
  subject_type: SubjectType;
  status: AcademicStatus;
  created_at: string;
  updated_at: string;
}

export interface CreateSubjectInput {
  name: string;
  code: string;
  credits: number;
  subject_type: SubjectType;
  status?: AcademicStatus;
}

export interface UpdateSubjectInput {
  name?: string;
  code?: string;
  credits?: number;
  subject_type?: SubjectType;
  status?: AcademicStatus;
}

export interface PaginatedSubjects {
  subjects: Subject[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// ==========================================
// Teacher Assignment Interfaces
// ==========================================
export interface TeacherAssignment {
  id: number;
  teacher_id: number;
  subject_id: number;
  class_id: number;
  created_at: string;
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

export interface CreateTeacherAssignmentInput {
  teacher_id: number;
  subject_id: number;
  class_id: number;
}
