import { Request, Response, NextFunction } from 'express';
import { ApiResponse } from '../utils/apiResponse.js';

export function validateChangePassword(req: Request, res: Response, next: NextFunction): void {
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || typeof currentPassword !== 'string') {
    res.status(400).json({
      success: false,
      message: 'Current password is required',
    } satisfies ApiResponse<null>);
    return;
  }

  if (!newPassword || typeof newPassword !== 'string' || newPassword.length < 6) {
    res.status(400).json({
      success: false,
      message: 'New password is required and must be at least 6 characters long',
    } satisfies ApiResponse<null>);
    return;
  }

  if (currentPassword === newPassword) {
    res.status(400).json({
      success: false,
      message: 'New password must be different from current password',
    } satisfies ApiResponse<null>);
    return;
  }

  next();
}

export function validateUpdateSettings(req: Request, res: Response, next: NextFunction): void {
  const { systemName, academicYear } = req.body;

  if (systemName !== undefined && (typeof systemName !== 'string' || systemName.trim().length === 0)) {
    res.status(400).json({
      success: false,
      message: 'System name must be a non-empty string',
    } satisfies ApiResponse<null>);
    return;
  }

  if (academicYear !== undefined && (typeof academicYear !== 'string' || academicYear.trim().length === 0)) {
    res.status(400).json({
      success: false,
      message: 'Academic year must be a non-empty string',
    } satisfies ApiResponse<null>);
    return;
  }

  next();
}
