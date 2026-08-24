import apiClient from './api';
import { ApiResponse } from '../types/api';
import {
  Department,
  CreateDepartmentInput,
  UpdateDepartmentInput,
  PaginatedDepartments,
  Course,
  CreateCourseInput,
  UpdateCourseInput,
  PaginatedCourses,
  ClassEntity,
  CreateClassInput,
  UpdateClassInput,
  PaginatedClasses,
  Subject,
  CreateSubjectInput,
  UpdateSubjectInput,
  PaginatedSubjects,
  TeacherAssignment,
  CreateTeacherAssignmentInput,
  AcademicStatus,
} from '../types/academic';

export const academicService = {
  // ==========================================
  // Departments
  // ==========================================
  getDepartments: async (params: { page?: number; limit?: number; search?: string; status?: string } = {}): Promise<PaginatedDepartments> => {
    const q = new URLSearchParams();
    if (params.page) q.append('page', params.page.toString());
    if (params.limit) q.append('limit', params.limit.toString());
    if (params.search) q.append('search', params.search);
    if (params.status) q.append('status', params.status);

    const res = await apiClient.get<ApiResponse<PaginatedDepartments>>(`/departments?${q.toString()}`);
    if (!res.data.data) throw new Error(res.data.message || 'Failed to fetch departments');
    return res.data.data;
  },

  getDepartmentById: async (id: number): Promise<Department> => {
    const res = await apiClient.get<ApiResponse<{ department: Department }>>(`/departments/${id}`);
    if (!res.data.data?.department) throw new Error('Department not found');
    return res.data.data.department;
  },

  createDepartment: async (input: CreateDepartmentInput): Promise<Department> => {
    const res = await apiClient.post<ApiResponse<{ department: Department }>>('/departments', input);
    if (!res.data.data?.department) throw new Error(res.data.message || 'Failed to create department');
    return res.data.data.department;
  },

  updateDepartment: async (id: number, input: UpdateDepartmentInput): Promise<Department> => {
    const res = await apiClient.put<ApiResponse<{ department: Department }>>(`/departments/${id}`, input);
    if (!res.data.data?.department) throw new Error(res.data.message || 'Failed to update department');
    return res.data.data.department;
  },

  updateDepartmentStatus: async (id: number, status: AcademicStatus): Promise<Department> => {
    const res = await apiClient.patch<ApiResponse<{ department: Department }>>(`/departments/${id}/status`, { status });
    if (!res.data.data?.department) throw new Error(res.data.message || 'Failed to update status');
    return res.data.data.department;
  },

  // ==========================================
  // Courses
  // ==========================================
  getCourses: async (params: { page?: number; limit?: number; search?: string; department_id?: number; status?: string } = {}): Promise<PaginatedCourses> => {
    const q = new URLSearchParams();
    if (params.page) q.append('page', params.page.toString());
    if (params.limit) q.append('limit', params.limit.toString());
    if (params.search) q.append('search', params.search);
    if (params.department_id) q.append('department_id', params.department_id.toString());
    if (params.status) q.append('status', params.status);

    const res = await apiClient.get<ApiResponse<PaginatedCourses>>(`/courses?${q.toString()}`);
    if (!res.data.data) throw new Error(res.data.message || 'Failed to fetch courses');
    return res.data.data;
  },

  getCourseById: async (id: number): Promise<Course> => {
    const res = await apiClient.get<ApiResponse<{ course: Course }>>(`/courses/${id}`);
    if (!res.data.data?.course) throw new Error('Course not found');
    return res.data.data.course;
  },

  createCourse: async (input: CreateCourseInput): Promise<Course> => {
    const res = await apiClient.post<ApiResponse<{ course: Course }>>('/courses', input);
    if (!res.data.data?.course) throw new Error(res.data.message || 'Failed to create course');
    return res.data.data.course;
  },

  updateCourse: async (id: number, input: UpdateCourseInput): Promise<Course> => {
    const res = await apiClient.put<ApiResponse<{ course: Course }>>(`/courses/${id}`, input);
    if (!res.data.data?.course) throw new Error(res.data.message || 'Failed to update course');
    return res.data.data.course;
  },

  updateCourseStatus: async (id: number, status: AcademicStatus): Promise<Course> => {
    const res = await apiClient.patch<ApiResponse<{ course: Course }>>(`/courses/${id}/status`, { status });
    if (!res.data.data?.course) throw new Error(res.data.message || 'Failed to update status');
    return res.data.data.course;
  },

  // ==========================================
  // Classes
  // ==========================================
  getClasses: async (params: { page?: number; limit?: number; search?: string; course_id?: number; academic_year?: string; semester?: number; status?: string } = {}): Promise<PaginatedClasses> => {
    const q = new URLSearchParams();
    if (params.page) q.append('page', params.page.toString());
    if (params.limit) q.append('limit', params.limit.toString());
    if (params.search) q.append('search', params.search);
    if (params.course_id) q.append('course_id', params.course_id.toString());
    if (params.academic_year) q.append('academic_year', params.academic_year);
    if (params.semester) q.append('semester', params.semester.toString());
    if (params.status) q.append('status', params.status);

    const res = await apiClient.get<ApiResponse<PaginatedClasses>>(`/classes?${q.toString()}`);
    if (!res.data.data) throw new Error(res.data.message || 'Failed to fetch classes');
    return res.data.data;
  },

  getClassById: async (id: number): Promise<ClassEntity> => {
    const res = await apiClient.get<ApiResponse<{ class: ClassEntity }>>(`/classes/${id}`);
    if (!res.data.data?.class) throw new Error('Class not found');
    return res.data.data.class;
  },

  createClass: async (input: CreateClassInput): Promise<ClassEntity> => {
    const res = await apiClient.post<ApiResponse<{ class: ClassEntity }>>('/classes', input);
    if (!res.data.data?.class) throw new Error(res.data.message || 'Failed to create class');
    return res.data.data.class;
  },

  updateClass: async (id: number, input: UpdateClassInput): Promise<ClassEntity> => {
    const res = await apiClient.put<ApiResponse<{ class: ClassEntity }>>(`/classes/${id}`, input);
    if (!res.data.data?.class) throw new Error(res.data.message || 'Failed to update class');
    return res.data.data.class;
  },

  updateClassStatus: async (id: number, status: AcademicStatus): Promise<ClassEntity> => {
    const res = await apiClient.patch<ApiResponse<{ class: ClassEntity }>>(`/classes/${id}/status`, { status });
    if (!res.data.data?.class) throw new Error(res.data.message || 'Failed to update status');
    return res.data.data.class;
  },

  // ==========================================
  // Subjects
  // ==========================================
  getSubjects: async (params: { page?: number; limit?: number; search?: string; subject_type?: string; status?: string } = {}): Promise<PaginatedSubjects> => {
    const q = new URLSearchParams();
    if (params.page) q.append('page', params.page.toString());
    if (params.limit) q.append('limit', params.limit.toString());
    if (params.search) q.append('search', params.search);
    if (params.subject_type) q.append('subject_type', params.subject_type);
    if (params.status) q.append('status', params.status);

    const res = await apiClient.get<ApiResponse<PaginatedSubjects>>(`/subjects?${q.toString()}`);
    if (!res.data.data) throw new Error(res.data.message || 'Failed to fetch subjects');
    return res.data.data;
  },

  getSubjectById: async (id: number): Promise<Subject> => {
    const res = await apiClient.get<ApiResponse<{ subject: Subject }>>(`/subjects/${id}`);
    if (!res.data.data?.subject) throw new Error('Subject not found');
    return res.data.data.subject;
  },

  createSubject: async (input: CreateSubjectInput): Promise<Subject> => {
    const res = await apiClient.post<ApiResponse<{ subject: Subject }>>('/subjects', input);
    if (!res.data.data?.subject) throw new Error(res.data.message || 'Failed to create subject');
    return res.data.data.subject;
  },

  updateSubject: async (id: number, input: UpdateSubjectInput): Promise<Subject> => {
    const res = await apiClient.put<ApiResponse<{ subject: Subject }>>(`/subjects/${id}`, input);
    if (!res.data.data?.subject) throw new Error(res.data.message || 'Failed to update subject');
    return res.data.data.subject;
  },

  updateSubjectStatus: async (id: number, status: AcademicStatus): Promise<Subject> => {
    const res = await apiClient.patch<ApiResponse<{ subject: Subject }>>(`/subjects/${id}/status`, { status });
    if (!res.data.data?.subject) throw new Error(res.data.message || 'Failed to update status');
    return res.data.data.subject;
  },

  // ==========================================
  // Teacher Assignments
  // ==========================================
  getTeacherAssignments: async (params: { teacher_id?: number; subject_id?: number; class_id?: number; search?: string } = {}): Promise<TeacherAssignment[]> => {
    const q = new URLSearchParams();
    if (params.teacher_id) q.append('teacher_id', params.teacher_id.toString());
    if (params.subject_id) q.append('subject_id', params.subject_id.toString());
    if (params.class_id) q.append('class_id', params.class_id.toString());
    if (params.search) q.append('search', params.search);

    const res = await apiClient.get<ApiResponse<{ assignments: TeacherAssignment[] }>>(`/teacher-assignments?${q.toString()}`);
    if (!res.data.data?.assignments) throw new Error(res.data.message || 'Failed to fetch assignments');
    return res.data.data.assignments;
  },

  createTeacherAssignment: async (input: CreateTeacherAssignmentInput): Promise<TeacherAssignment> => {
    const res = await apiClient.post<ApiResponse<{ assignment: TeacherAssignment }>>('/teacher-assignments', input);
    if (!res.data.data?.assignment) throw new Error(res.data.message || 'Failed to create assignment');
    return res.data.data.assignment;
  },

  deleteTeacherAssignment: async (id: number): Promise<void> => {
    await apiClient.delete(`/teacher-assignments/${id}`);
  },
};

export default academicService;
