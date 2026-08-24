import { Request, Response, NextFunction } from 'express';
import { ApiResponse } from '../utils/apiResponse.js';
import { DayOfWeek } from '../models/timetable.model.js';

const VALID_DAYS: DayOfWeek[] = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

const TIME_REGEX = /^([01]\d|2[0-3]):([0-5]\d)(:([0-5]\d))?$/;

function normalizeTime(timeStr: string): string {
  // Convert HH:MM to HH:MM:00 if needed for standard comparison
  const parts = timeStr.split(':');
  if (parts.length === 2) {
    return `${parts[0]}:${parts[1]}:00`;
  }
  return timeStr;
}

export function validateCreateTimetable(req: Request, res: Response, Next: NextFunction): void {
  const { classId, subjectId, teacherId, dayOfWeek, startTime, endTime, room, status } = req.body;

  if (!classId || isNaN(Number(classId)) || Number(classId) <= 0) {
    res.status(400).json({
      success: false,
      message: 'A valid classId is required',
    } satisfies ApiResponse<null>);
    return;
  }

  if (!subjectId || isNaN(Number(subjectId)) || Number(subjectId) <= 0) {
    res.status(400).json({
      success: false,
      message: 'A valid subjectId is required',
    } satisfies ApiResponse<null>);
    return;
  }

  if (!teacherId || isNaN(Number(teacherId)) || Number(teacherId) <= 0) {
    res.status(400).json({
      success: false,
      message: 'A valid teacherId is required',
    } satisfies ApiResponse<null>);
    return;
  }

  if (!dayOfWeek || !VALID_DAYS.includes(dayOfWeek)) {
    res.status(400).json({
      success: false,
      message: `Invalid day of week. Must be one of: ${VALID_DAYS.join(', ')}`,
    } satisfies ApiResponse<null>);
    return;
  }

  if (!startTime || typeof startTime !== 'string' || !TIME_REGEX.test(startTime.trim())) {
    res.status(400).json({
      success: false,
      message: 'A valid start time in HH:MM or HH:MM:SS format is required',
    } satisfies ApiResponse<null>);
    return;
  }

  if (!endTime || typeof endTime !== 'string' || !TIME_REGEX.test(endTime.trim())) {
    res.status(400).json({
      success: false,
      message: 'A valid end time in HH:MM or HH:MM:SS format is required',
    } satisfies ApiResponse<null>);
    return;
  }

  const normStart = normalizeTime(startTime.trim());
  const normEnd = normalizeTime(endTime.trim());

  if (normStart >= normEnd) {
    res.status(400).json({
      success: false,
      message: 'Start time must be strictly earlier than end time',
    } satisfies ApiResponse<null>);
    return;
  }

  if (!room || typeof room !== 'string' || room.trim().length === 0) {
    res.status(400).json({
      success: false,
      message: 'Room / Lecture hall is required',
    } satisfies ApiResponse<null>);
    return;
  }

  if (room.trim().length > 50) {
    res.status(400).json({
      success: false,
      message: 'Room cannot exceed 50 characters',
    } satisfies ApiResponse<null>);
    return;
  }

  if (status !== undefined && status !== 'active' && status !== 'inactive') {
    res.status(400).json({
      success: false,
      message: 'Status must be either "active" or "inactive"',
    } satisfies ApiResponse<null>);
    return;
  }

  Next();
}

export function validateUpdateTimetable(req: Request, res: Response, Next: NextFunction): void {
  const { classId, subjectId, teacherId, dayOfWeek, startTime, endTime, room, status } = req.body;

  if (classId !== undefined && (isNaN(Number(classId)) || Number(classId) <= 0)) {
    res.status(400).json({
      success: false,
      message: 'Invalid classId provided',
    } satisfies ApiResponse<null>);
    return;
  }

  if (subjectId !== undefined && (isNaN(Number(subjectId)) || Number(subjectId) <= 0)) {
    res.status(400).json({
      success: false,
      message: 'Invalid subjectId provided',
    } satisfies ApiResponse<null>);
    return;
  }

  if (teacherId !== undefined && (isNaN(Number(teacherId)) || Number(teacherId) <= 0)) {
    res.status(400).json({
      success: false,
      message: 'Invalid teacherId provided',
    } satisfies ApiResponse<null>);
    return;
  }

  if (dayOfWeek !== undefined && !VALID_DAYS.includes(dayOfWeek)) {
    res.status(400).json({
      success: false,
      message: `Invalid day of week. Must be one of: ${VALID_DAYS.join(', ')}`,
    } satisfies ApiResponse<null>);
    return;
  }

  if (startTime !== undefined && (typeof startTime !== 'string' || !TIME_REGEX.test(startTime.trim()))) {
    res.status(400).json({
      success: false,
      message: 'A valid start time in HH:MM or HH:MM:SS format is required',
    } satisfies ApiResponse<null>);
    return;
  }

  if (endTime !== undefined && (typeof endTime !== 'string' || !TIME_REGEX.test(endTime.trim()))) {
    res.status(400).json({
      success: false,
      message: 'A valid end time in HH:MM or HH:MM:SS format is required',
    } satisfies ApiResponse<null>);
    return;
  }

  if (startTime !== undefined && endTime !== undefined) {
    const normStart = normalizeTime(startTime.trim());
    const normEnd = normalizeTime(endTime.trim());

    if (normStart >= normEnd) {
      res.status(400).json({
        success: false,
        message: 'Start time must be strictly earlier than end time',
      } satisfies ApiResponse<null>);
      return;
    }
  }

  if (room !== undefined && (typeof room !== 'string' || room.trim().length === 0 || room.trim().length > 50)) {
    res.status(400).json({
      success: false,
      message: 'Room must be between 1 and 50 characters',
    } satisfies ApiResponse<null>);
    return;
  }

  if (status !== undefined && status !== 'active' && status !== 'inactive') {
    res.status(400).json({
      success: false,
      message: 'Status must be either "active" or "inactive"',
    } satisfies ApiResponse<null>);
    return;
  }

  Next();
}
