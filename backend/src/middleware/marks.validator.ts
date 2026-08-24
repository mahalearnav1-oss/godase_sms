import { Request, Response, NextFunction } from 'express';
import { ApiResponse } from '../utils/apiResponse.js';

export function validateCreateMark(req: Request, res: Response, Next: NextFunction): void {
  const { examId, studentId, subjectId, marksObtained, remarks } = req.body;

  if (!examId || isNaN(Number(examId)) || Number(examId) <= 0) {
    res.status(400).json({
      success: false,
      message: 'A valid examId is required',
    } satisfies ApiResponse<null>);
    return;
  }

  if (!studentId || isNaN(Number(studentId)) || Number(studentId) <= 0) {
    res.status(400).json({
      success: false,
      message: 'A valid studentId is required',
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

  if (marksObtained === undefined || marksObtained === null || isNaN(Number(marksObtained))) {
    res.status(400).json({
      success: false,
      message: 'Marks obtained is required and must be a valid number',
    } satisfies ApiResponse<null>);
    return;
  }

  if (Number(marksObtained) < 0) {
    res.status(400).json({
      success: false,
      message: 'Marks obtained cannot be negative',
    } satisfies ApiResponse<null>);
    return;
  }

  if (remarks !== undefined && typeof remarks === 'string' && remarks.length > 255) {
    res.status(400).json({
      success: false,
      message: 'Remarks cannot exceed 255 characters',
    } satisfies ApiResponse<null>);
    return;
  }

  Next();
}

export function validateBulkMarks(req: Request, res: Response, Next: NextFunction): void {
  const { examId, subjectId, records } = req.body;

  if (!examId || isNaN(Number(examId)) || Number(examId) <= 0) {
    res.status(400).json({
      success: false,
      message: 'A valid examId is required',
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

  if (!records || !Array.isArray(records) || records.length === 0) {
    res.status(400).json({
      success: false,
      message: 'Records array is required and must contain at least one student mark entry',
    } satisfies ApiResponse<null>);
    return;
  }

  for (let i = 0; i < records.length; i++) {
    const r = records[i];
    if (!r.studentId || isNaN(Number(r.studentId)) || Number(r.studentId) <= 0) {
      res.status(400).json({
        success: false,
        message: `Record at index ${i} has an invalid studentId`,
      } satisfies ApiResponse<null>);
      return;
    }

    if (r.marksObtained === undefined || r.marksObtained === null || isNaN(Number(r.marksObtained))) {
      res.status(400).json({
        success: false,
        message: `Record for student ${r.studentId} has invalid marks`,
      } satisfies ApiResponse<null>);
      return;
    }

    if (Number(r.marksObtained) < 0) {
      res.status(400).json({
        success: false,
        message: `Marks obtained for student ${r.studentId} cannot be negative`,
      } satisfies ApiResponse<null>);
      return;
    }
  }

  Next();
}

export function validateUpdateMark(req: Request, res: Response, Next: NextFunction): void {
  const { marksObtained, remarks } = req.body;

  if (marksObtained === undefined || marksObtained === null || isNaN(Number(marksObtained))) {
    res.status(400).json({
      success: false,
      message: 'Marks obtained is required and must be a valid number',
    } satisfies ApiResponse<null>);
    return;
  }

  if (Number(marksObtained) < 0) {
    res.status(400).json({
      success: false,
      message: 'Marks obtained cannot be negative',
    } satisfies ApiResponse<null>);
    return;
  }

  if (remarks !== undefined && typeof remarks === 'string' && remarks.length > 255) {
    res.status(400).json({
      success: false,
      message: 'Remarks cannot exceed 255 characters',
    } satisfies ApiResponse<null>);
    return;
  }

  Next();
}
