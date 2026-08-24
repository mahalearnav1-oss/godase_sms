import { Request, Response, NextFunction } from 'express';
import { sendResponse } from '../utils/apiResponse.js';

const VALID_ENROLLMENT_STATUSES = ['active', 'completed', 'cancelled'];

export const validateCreateEnrollment = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const studentId = req.body.studentId ?? req.body.student_id;
  const classId = req.body.classId ?? req.body.class_id;
  const academicYear = req.body.academicYear ?? req.body.academic_year;
  const enrollmentDate = req.body.enrollmentDate ?? req.body.enrollment_date;
  const status = req.body.status;

  if (!studentId || isNaN(Number(studentId)) || Number(studentId) <= 0) {
    sendResponse(res, 400, false, 'A valid Student ID is required');
    return;
  }

  if (!classId || isNaN(Number(classId)) || Number(classId) <= 0) {
    sendResponse(res, 400, false, 'A valid Class ID is required');
    return;
  }

  if (!academicYear || typeof academicYear !== 'string' || !academicYear.trim()) {
    sendResponse(res, 400, false, 'Academic year is required (e.g. 2026-27)');
    return;
  }

  if (!enrollmentDate || isNaN(Date.parse(enrollmentDate))) {
    sendResponse(res, 400, false, 'A valid enrollment date (YYYY-MM-DD) is required');
    return;
  }

  if (status && !VALID_ENROLLMENT_STATUSES.includes(status.toLowerCase().trim())) {
    sendResponse(res, 400, false, 'Status must be one of: active, completed, cancelled');
    return;
  }

  next();
};

export const validateTransferEnrollment = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const classId = req.body.classId ?? req.body.class_id;
  const academicYear = req.body.academicYear ?? req.body.academic_year;
  const enrollmentDate = req.body.enrollmentDate ?? req.body.enrollment_date;

  if (!classId || isNaN(Number(classId)) || Number(classId) <= 0) {
    sendResponse(res, 400, false, 'A valid new Class ID is required for transfer');
    return;
  }

  if (academicYear !== undefined && (typeof academicYear !== 'string' || !academicYear.trim())) {
    sendResponse(res, 400, false, 'Academic year cannot be empty');
    return;
  }

  if (enrollmentDate !== undefined && isNaN(Date.parse(enrollmentDate))) {
    sendResponse(res, 400, false, 'A valid enrollment date (YYYY-MM-DD) is required');
    return;
  }

  next();
};

export const validateEnrollmentStatus = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const { status } = req.body;
  if (!status || typeof status !== 'string' || !VALID_ENROLLMENT_STATUSES.includes(status.toLowerCase().trim())) {
    sendResponse(res, 400, false, 'Status is required and must be one of: active, completed, cancelled');
    return;
  }
  next();
};
