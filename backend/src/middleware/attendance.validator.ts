import { Request, Response, NextFunction } from 'express';
import { sendResponse } from '../utils/apiResponse.js';

const VALID_STATUSES = ['present', 'absent', 'late'];
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Middleware to validate single attendance creation request
 */
export function validateCreateAttendance(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const studentId = req.body.studentId ?? req.body.student_id;
  const classId = req.body.classId ?? req.body.class_id;
  const subjectId = req.body.subjectId ?? req.body.subject_id;
  const attendanceDate = req.body.attendanceDate ?? req.body.attendance_date;
  const status = req.body.status;
  const remarks = req.body.remarks;

  if (!studentId || isNaN(Number(studentId)) || Number(studentId) <= 0) {
    sendResponse(res, 400, false, 'A valid Student ID is required');
    return;
  }

  if (!classId || isNaN(Number(classId)) || Number(classId) <= 0) {
    sendResponse(res, 400, false, 'A valid Class ID is required');
    return;
  }

  if (!subjectId || isNaN(Number(subjectId)) || Number(subjectId) <= 0) {
    sendResponse(res, 400, false, 'A valid Subject ID is required');
    return;
  }

  if (!attendanceDate || typeof attendanceDate !== 'string' || !DATE_REGEX.test(attendanceDate)) {
    sendResponse(res, 400, false, 'A valid attendance date in YYYY-MM-DD format is required');
    return;
  }

  const parsedDate = new Date(attendanceDate);
  if (isNaN(parsedDate.getTime())) {
    sendResponse(res, 400, false, 'Invalid attendance date provided');
    return;
  }

  if (!status || !VALID_STATUSES.includes(status)) {
    sendResponse(res, 400, false, "Status must be one of 'present', 'absent', or 'late'");
    return;
  }

  if (remarks !== undefined && remarks !== null && typeof remarks === 'string' && remarks.length > 255) {
    sendResponse(res, 400, false, 'Remarks must not exceed 255 characters');
    return;
  }

  // Normalize fields on body
  req.body.studentId = Number(studentId);
  req.body.classId = Number(classId);
  req.body.subjectId = Number(subjectId);
  req.body.attendanceDate = attendanceDate;
  req.body.status = status;
  req.body.remarks = remarks !== undefined && remarks !== null ? String(remarks).trim() : undefined;

  next();
}

/**
 * Middleware to validate bulk attendance creation request
 */
export function validateBulkAttendance(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const classId = req.body.classId ?? req.body.class_id;
  const subjectId = req.body.subjectId ?? req.body.subject_id;
  const attendanceDate = req.body.attendanceDate ?? req.body.attendance_date;
  const records = req.body.records;

  if (!classId || isNaN(Number(classId)) || Number(classId) <= 0) {
    sendResponse(res, 400, false, 'A valid Class ID is required');
    return;
  }

  if (!subjectId || isNaN(Number(subjectId)) || Number(subjectId) <= 0) {
    sendResponse(res, 400, false, 'A valid Subject ID is required');
    return;
  }

  if (!attendanceDate || typeof attendanceDate !== 'string' || !DATE_REGEX.test(attendanceDate)) {
    sendResponse(res, 400, false, 'A valid attendance date in YYYY-MM-DD format is required');
    return;
  }

  const parsedDate = new Date(attendanceDate);
  if (isNaN(parsedDate.getTime())) {
    sendResponse(res, 400, false, 'Invalid attendance date provided');
    return;
  }

  if (!Array.isArray(records) || records.length === 0) {
    sendResponse(res, 400, false, 'A non-empty array of student attendance records is required');
    return;
  }

  const normalizedRecords: Array<{ studentId: number; status: 'present' | 'absent' | 'late'; remarks?: string }> = [];
  const seenStudentIds = new Set<number>();

  for (let i = 0; i < records.length; i++) {
    const item = records[i];
    const sId = item?.studentId ?? item?.student_id;
    const st = item?.status;
    const rem = item?.remarks;

    if (!sId || isNaN(Number(sId)) || Number(sId) <= 0) {
      sendResponse(res, 400, false, `Record at index ${i} contains an invalid Student ID`);
      return;
    }

    const numStudentId = Number(sId);
    if (seenStudentIds.has(numStudentId)) {
      sendResponse(res, 400, false, `Duplicate student ID ${numStudentId} found in bulk submission`);
      return;
    }
    seenStudentIds.add(numStudentId);

    if (!st || !VALID_STATUSES.includes(st)) {
      sendResponse(res, 400, false, `Record at index ${i} has invalid status '${st}'. Must be 'present', 'absent', or 'late'`);
      return;
    }

    if (rem !== undefined && rem !== null && typeof rem === 'string' && rem.length > 255) {
      sendResponse(res, 400, false, `Remarks at index ${i} must not exceed 255 characters`);
      return;
    }

    normalizedRecords.push({
      studentId: numStudentId,
      status: st,
      remarks: rem !== undefined && rem !== null ? String(rem).trim() : undefined,
    });
  }

  req.body.classId = Number(classId);
  req.body.subjectId = Number(subjectId);
  req.body.attendanceDate = attendanceDate;
  req.body.records = normalizedRecords;

  next();
}

/**
 * Middleware to validate attendance update request
 */
export function validateUpdateAttendance(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const { status, remarks } = req.body;

  if (status === undefined && remarks === undefined) {
    sendResponse(res, 400, false, 'At least status or remarks must be provided for update');
    return;
  }

  if (status !== undefined && !VALID_STATUSES.includes(status)) {
    sendResponse(res, 400, false, "Status must be one of 'present', 'absent', or 'late'");
    return;
  }

  if (remarks !== undefined && remarks !== null && typeof remarks === 'string' && remarks.length > 255) {
    sendResponse(res, 400, false, 'Remarks must not exceed 255 characters');
    return;
  }

  next();
}
