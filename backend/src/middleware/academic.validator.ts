import { Request, Response, NextFunction } from 'express';
import { sendResponse } from '../utils/apiResponse.js';

const VALID_STATUSES = ['active', 'inactive'];
const VALID_SUBJECT_TYPES = ['theory', 'practical', 'elective'];

// ==========================================
// Generic Status Validator
// ==========================================
export const validateAcademicStatusUpdate = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const { status } = req.body;
  if (!status || typeof status !== 'string' || !VALID_STATUSES.includes(status.toLowerCase().trim())) {
    sendResponse(res, 400, false, 'Status is required and must be either active or inactive');
    return;
  }
  next();
};

// ==========================================
// Department Validators
// ==========================================
export const validateCreateDepartment = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const { name, code, status } = req.body;

  if (!name || typeof name !== 'string' || !name.trim()) {
    sendResponse(res, 400, false, 'Department name is required');
    return;
  }

  if (!code || typeof code !== 'string' || !code.trim()) {
    sendResponse(res, 400, false, 'Department code is required');
    return;
  }

  if (status && !VALID_STATUSES.includes(status.toLowerCase().trim())) {
    sendResponse(res, 400, false, 'Status must be either active or inactive');
    return;
  }

  next();
};

export const validateUpdateDepartment = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const { name, code, status } = req.body;

  if (name !== undefined && (typeof name !== 'string' || !name.trim())) {
    sendResponse(res, 400, false, 'Department name cannot be empty');
    return;
  }

  if (code !== undefined && (typeof code !== 'string' || !code.trim())) {
    sendResponse(res, 400, false, 'Department code cannot be empty');
    return;
  }

  if (status !== undefined && !VALID_STATUSES.includes(status.toLowerCase().trim())) {
    sendResponse(res, 400, false, 'Status must be either active or inactive');
    return;
  }

  next();
};

// ==========================================
// Course Validators
// ==========================================
export const validateCreateCourse = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const { department_id, name, code, duration_years, status } = req.body;

  if (!department_id || isNaN(Number(department_id)) || Number(department_id) <= 0) {
    sendResponse(res, 400, false, 'A valid Department ID is required');
    return;
  }

  if (!name || typeof name !== 'string' || !name.trim()) {
    sendResponse(res, 400, false, 'Course name is required');
    return;
  }

  if (!code || typeof code !== 'string' || !code.trim()) {
    sendResponse(res, 400, false, 'Course code is required');
    return;
  }

  if (!duration_years || isNaN(Number(duration_years)) || Number(duration_years) <= 0) {
    sendResponse(res, 400, false, 'Course duration in years must be a positive integer');
    return;
  }

  if (status && !VALID_STATUSES.includes(status.toLowerCase().trim())) {
    sendResponse(res, 400, false, 'Status must be either active or inactive');
    return;
  }

  next();
};

export const validateUpdateCourse = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const { department_id, name, code, duration_years, status } = req.body;

  if (department_id !== undefined && (isNaN(Number(department_id)) || Number(department_id) <= 0)) {
    sendResponse(res, 400, false, 'A valid Department ID is required');
    return;
  }

  if (name !== undefined && (typeof name !== 'string' || !name.trim())) {
    sendResponse(res, 400, false, 'Course name cannot be empty');
    return;
  }

  if (code !== undefined && (typeof code !== 'string' || !code.trim())) {
    sendResponse(res, 400, false, 'Course code cannot be empty');
    return;
  }

  if (duration_years !== undefined && (isNaN(Number(duration_years)) || Number(duration_years) <= 0)) {
    sendResponse(res, 400, false, 'Course duration in years must be a positive integer');
    return;
  }

  if (status !== undefined && !VALID_STATUSES.includes(status.toLowerCase().trim())) {
    sendResponse(res, 400, false, 'Status must be either active or inactive');
    return;
  }

  next();
};

// ==========================================
// Class Validators
// ==========================================
export const validateCreateClass = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const { course_id, name, academic_year, semester, division, status } = req.body;

  if (!course_id || isNaN(Number(course_id)) || Number(course_id) <= 0) {
    sendResponse(res, 400, false, 'A valid Course ID is required');
    return;
  }

  if (!name || typeof name !== 'string' || !name.trim()) {
    sendResponse(res, 400, false, 'Class name is required');
    return;
  }

  if (!academic_year || typeof academic_year !== 'string' || !academic_year.trim()) {
    sendResponse(res, 400, false, 'Academic year is required (e.g. 2026-27)');
    return;
  }

  if (semester === undefined || isNaN(Number(semester)) || Number(semester) <= 0) {
    sendResponse(res, 400, false, 'Semester must be a positive integer');
    return;
  }

  if (!division || typeof division !== 'string' || !division.trim()) {
    sendResponse(res, 400, false, 'Division is required (e.g. A)');
    return;
  }

  if (status && !VALID_STATUSES.includes(status.toLowerCase().trim())) {
    sendResponse(res, 400, false, 'Status must be either active or inactive');
    return;
  }

  next();
};

export const validateUpdateClass = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const { course_id, name, academic_year, semester, division, status } = req.body;

  if (course_id !== undefined && (isNaN(Number(course_id)) || Number(course_id) <= 0)) {
    sendResponse(res, 400, false, 'A valid Course ID is required');
    return;
  }

  if (name !== undefined && (typeof name !== 'string' || !name.trim())) {
    sendResponse(res, 400, false, 'Class name cannot be empty');
    return;
  }

  if (academic_year !== undefined && (typeof academic_year !== 'string' || !academic_year.trim())) {
    sendResponse(res, 400, false, 'Academic year cannot be empty');
    return;
  }

  if (semester !== undefined && (isNaN(Number(semester)) || Number(semester) <= 0)) {
    sendResponse(res, 400, false, 'Semester must be a positive integer');
    return;
  }

  if (division !== undefined && (typeof division !== 'string' || !division.trim())) {
    sendResponse(res, 400, false, 'Division cannot be empty');
    return;
  }

  if (status !== undefined && !VALID_STATUSES.includes(status.toLowerCase().trim())) {
    sendResponse(res, 400, false, 'Status must be either active or inactive');
    return;
  }

  next();
};

// ==========================================
// Subject Validators
// ==========================================
export const validateCreateSubject = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const { name, code, credits, subject_type, status } = req.body;

  if (!name || typeof name !== 'string' || !name.trim()) {
    sendResponse(res, 400, false, 'Subject name is required');
    return;
  }

  if (!code || typeof code !== 'string' || !code.trim()) {
    sendResponse(res, 400, false, 'Subject code is required');
    return;
  }

  if (credits === undefined || isNaN(Number(credits)) || Number(credits) <= 0) {
    sendResponse(res, 400, false, 'Credits must be a positive number');
    return;
  }

  if (!subject_type || typeof subject_type !== 'string' || !VALID_SUBJECT_TYPES.includes(subject_type.toLowerCase().trim())) {
    sendResponse(res, 400, false, 'Subject type must be one of: theory, practical, elective');
    return;
  }

  if (status && !VALID_STATUSES.includes(status.toLowerCase().trim())) {
    sendResponse(res, 400, false, 'Status must be either active or inactive');
    return;
  }

  next();
};

export const validateUpdateSubject = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const { name, code, credits, subject_type, status } = req.body;

  if (name !== undefined && (typeof name !== 'string' || !name.trim())) {
    sendResponse(res, 400, false, 'Subject name cannot be empty');
    return;
  }

  if (code !== undefined && (typeof code !== 'string' || !code.trim())) {
    sendResponse(res, 400, false, 'Subject code cannot be empty');
    return;
  }

  if (credits !== undefined && (isNaN(Number(credits)) || Number(credits) <= 0)) {
    sendResponse(res, 400, false, 'Credits must be a positive number');
    return;
  }

  if (subject_type !== undefined && !VALID_SUBJECT_TYPES.includes(subject_type.toLowerCase().trim())) {
    sendResponse(res, 400, false, 'Subject type must be one of: theory, practical, elective');
    return;
  }

  if (status !== undefined && !VALID_STATUSES.includes(status.toLowerCase().trim())) {
    sendResponse(res, 400, false, 'Status must be either active or inactive');
    return;
  }

  next();
};

// ==========================================
// Teacher Assignment Validators
// ==========================================
export const validateCreateTeacherAssignment = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const { teacher_id, subject_id, class_id } = req.body;

  if (!teacher_id || isNaN(Number(teacher_id)) || Number(teacher_id) <= 0) {
    sendResponse(res, 400, false, 'A valid Teacher ID is required');
    return;
  }

  if (!subject_id || isNaN(Number(subject_id)) || Number(subject_id) <= 0) {
    sendResponse(res, 400, false, 'A valid Subject ID is required');
    return;
  }

  if (!class_id || isNaN(Number(class_id)) || Number(class_id) <= 0) {
    sendResponse(res, 400, false, 'A valid Class ID is required');
    return;
  }

  next();
};
