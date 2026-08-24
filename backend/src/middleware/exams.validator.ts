import { Request, Response, NextFunction } from 'express';
import { ApiResponse } from '../utils/apiResponse.js';
import { ExamType, ExamStatus } from '../models/exam.model.js';

const VALID_EXAM_TYPES: ExamType[] = ['unit_test', 'midterm', 'final', 'practical', 'internal'];
const VALID_EXAM_STATUSES: ExamStatus[] = ['draft', 'published', 'completed'];
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const ACADEMIC_YEAR_REGEX = /^\d{4}-\d{2,4}$/;

export function validateCreateExam(req: Request, res: Response, Next: NextFunction): void {
  const { name, academicYear, classId, examType, startDate, endDate } = req.body;

  if (!name || typeof name !== 'string' || name.trim().length === 0) {
    res.status(400).json({
      success: false,
      message: 'Exam name is required and cannot be empty',
    } satisfies ApiResponse<null>);
    return;
  }

  if (name.trim().length > 150) {
    res.status(400).json({
      success: false,
      message: 'Exam name cannot exceed 150 characters',
    } satisfies ApiResponse<null>);
    return;
  }

  if (!academicYear || typeof academicYear !== 'string' || !ACADEMIC_YEAR_REGEX.test(academicYear.trim())) {
    res.status(400).json({
      success: false,
      message: 'Valid academic year is required (e.g. 2026-27 or 2026-2027)',
    } satisfies ApiResponse<null>);
    return;
  }

  if (!classId || isNaN(Number(classId)) || Number(classId) <= 0) {
    res.status(400).json({
      success: false,
      message: 'A valid classId is required',
    } satisfies ApiResponse<null>);
    return;
  }

  if (!examType || !VALID_EXAM_TYPES.includes(examType)) {
    res.status(400).json({
      success: false,
      message: `Invalid exam type. Must be one of: ${VALID_EXAM_TYPES.join(', ')}`,
    } satisfies ApiResponse<null>);
    return;
  }

  if (!startDate || typeof startDate !== 'string' || !DATE_REGEX.test(startDate.trim())) {
    res.status(400).json({
      success: false,
      message: 'Valid startDate is required (YYYY-MM-DD format)',
    } satisfies ApiResponse<null>);
    return;
  }

  if (!endDate || typeof endDate !== 'string' || !DATE_REGEX.test(endDate.trim())) {
    res.status(400).json({
      success: false,
      message: 'Valid endDate is required (YYYY-MM-DD format)',
    } satisfies ApiResponse<null>);
    return;
  }

  if (new Date(endDate) < new Date(startDate)) {
    res.status(400).json({
      success: false,
      message: 'End date must be greater than or equal to start date',
    } satisfies ApiResponse<null>);
    return;
  }

  Next();
}

export function validateUpdateExam(req: Request, res: Response, Next: NextFunction): void {
  const { name, academicYear, examType, startDate, endDate } = req.body;

  if (name !== undefined) {
    if (typeof name !== 'string' || name.trim().length === 0) {
      res.status(400).json({
        success: false,
        message: 'Exam name cannot be empty',
      } satisfies ApiResponse<null>);
      return;
    }
    if (name.trim().length > 150) {
      res.status(400).json({
        success: false,
        message: 'Exam name cannot exceed 150 characters',
      } satisfies ApiResponse<null>);
      return;
    }
  }

  if (academicYear !== undefined) {
    if (typeof academicYear !== 'string' || !ACADEMIC_YEAR_REGEX.test(academicYear.trim())) {
      res.status(400).json({
        success: false,
        message: 'Valid academic year is required (e.g. 2026-27 or 2026-2027)',
      } satisfies ApiResponse<null>);
      return;
    }
  }

  if (examType !== undefined && !VALID_EXAM_TYPES.includes(examType)) {
    res.status(400).json({
      success: false,
      message: `Invalid exam type. Must be one of: ${VALID_EXAM_TYPES.join(', ')}`,
    } satisfies ApiResponse<null>);
    return;
  }

  if (startDate !== undefined && (typeof startDate !== 'string' || !DATE_REGEX.test(startDate.trim()))) {
    res.status(400).json({
      success: false,
      message: 'Valid startDate is required (YYYY-MM-DD format)',
    } satisfies ApiResponse<null>);
    return;
  }

  if (endDate !== undefined && (typeof endDate !== 'string' || !DATE_REGEX.test(endDate.trim()))) {
    res.status(400).json({
      success: false,
      message: 'Valid endDate is required (YYYY-MM-DD format)',
    } satisfies ApiResponse<null>);
    return;
  }

  if (startDate && endDate && new Date(endDate) < new Date(startDate)) {
    res.status(400).json({
      success: false,
      message: 'End date must be greater than or equal to start date',
    } satisfies ApiResponse<null>);
    return;
  }

  Next();
}

export function validateUpdateExamStatus(req: Request, res: Response, Next: NextFunction): void {
  const { status } = req.body;

  if (!status || !VALID_EXAM_STATUSES.includes(status)) {
    res.status(400).json({
      success: false,
      message: `Invalid status. Must be one of: ${VALID_EXAM_STATUSES.join(', ')}`,
    } satisfies ApiResponse<null>);
    return;
  }

  Next();
}

export function validateAddExamSubject(req: Request, res: Response, Next: NextFunction): void {
  const { subjectId, maxMarks, passingMarks } = req.body;

  if (!subjectId || isNaN(Number(subjectId)) || Number(subjectId) <= 0) {
    res.status(400).json({
      success: false,
      message: 'A valid subjectId is required',
    } satisfies ApiResponse<null>);
    return;
  }

  const max = maxMarks !== undefined ? Number(maxMarks) : 100;
  const pass = passingMarks !== undefined ? Number(passingMarks) : 40;

  if (isNaN(max) || max <= 0) {
    res.status(400).json({
      success: false,
      message: 'Maximum marks must be a positive number greater than 0',
    } satisfies ApiResponse<null>);
    return;
  }

  if (isNaN(pass) || pass < 0) {
    res.status(400).json({
      success: false,
      message: 'Passing marks must be a non-negative number',
    } satisfies ApiResponse<null>);
    return;
  }

  if (pass > max) {
    res.status(400).json({
      success: false,
      message: 'Passing marks cannot exceed maximum marks',
    } satisfies ApiResponse<null>);
    return;
  }

  Next();
}

export function validateUpdateExamSubject(req: Request, res: Response, Next: NextFunction): void {
  const { maxMarks, passingMarks } = req.body;

  if (maxMarks === undefined || isNaN(Number(maxMarks)) || Number(maxMarks) <= 0) {
    res.status(400).json({
      success: false,
      message: 'Maximum marks must be a positive number greater than 0',
    } satisfies ApiResponse<null>);
    return;
  }

  if (passingMarks === undefined || isNaN(Number(passingMarks)) || Number(passingMarks) < 0) {
    res.status(400).json({
      success: false,
      message: 'Passing marks must be a non-negative number',
    } satisfies ApiResponse<null>);
    return;
  }

  if (Number(passingMarks) > Number(maxMarks)) {
    res.status(400).json({
      success: false,
      message: 'Passing marks cannot exceed maximum marks',
    } satisfies ApiResponse<null>);
    return;
  }

  Next();
}
