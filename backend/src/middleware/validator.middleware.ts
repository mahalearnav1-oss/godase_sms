import { Request, Response, NextFunction } from 'express';
import { sendResponse } from '../utils/apiResponse.js';

// Basic email regex pattern
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const validateLoginInput = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const { email, password } = req.body;

  if (!email || typeof email !== 'string' || !email.trim()) {
    sendResponse(res, 400, false, 'Email is required');
    return;
  }

  if (!EMAIL_REGEX.test(email.trim())) {
    sendResponse(res, 400, false, 'Please enter a valid email address');
    return;
  }

  if (!password || typeof password !== 'string' || !password.trim()) {
    sendResponse(res, 400, false, 'Password is required');
    return;
  }

  next();
};
