import { Request, Response, NextFunction } from 'express';
import { sendResponse } from '../utils/apiResponse.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const VALID_GENDERS = ['male', 'female', 'other'];
const VALID_STATUSES = ['active', 'inactive'];

export const validateCreateTeacher = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const {
    email,
    password,
    employee_number,
    full_name,
    date_of_birth,
    gender,
    qualification,
    phone,
    joining_date,
    status,
  } = req.body;

  if (!employee_number || typeof employee_number !== 'string' || !employee_number.trim()) {
    sendResponse(res, 400, false, 'Employee number is required');
    return;
  }

  if (!full_name || typeof full_name !== 'string' || !full_name.trim()) {
    sendResponse(res, 400, false, 'Full name is required');
    return;
  }

  if (!email || typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
    sendResponse(res, 400, false, 'A valid email address is required');
    return;
  }

  if (!password || typeof password !== 'string' || password.length < 6) {
    sendResponse(res, 400, false, 'Initial password is required (minimum 6 characters)');
    return;
  }

  if (!date_of_birth || typeof date_of_birth !== 'string' || !DATE_REGEX.test(date_of_birth.trim()) || isNaN(Date.parse(date_of_birth))) {
    sendResponse(res, 400, false, 'A valid date of birth (YYYY-MM-DD) is required');
    return;
  }

  if (!gender || typeof gender !== 'string' || !VALID_GENDERS.includes(gender.toLowerCase().trim())) {
    sendResponse(res, 400, false, 'Gender must be one of: male, female, other');
    return;
  }

  if (!qualification || typeof qualification !== 'string' || !qualification.trim()) {
    sendResponse(res, 400, false, 'Academic qualification is required');
    return;
  }

  if (!phone || typeof phone !== 'string' || phone.trim().length < 7) {
    sendResponse(res, 400, false, 'A valid contact phone number is required');
    return;
  }

  if (!joining_date || typeof joining_date !== 'string' || !DATE_REGEX.test(joining_date.trim()) || isNaN(Date.parse(joining_date))) {
    sendResponse(res, 400, false, 'A valid joining date (YYYY-MM-DD) is required');
    return;
  }

  if (status && !VALID_STATUSES.includes(status.toLowerCase().trim())) {
    sendResponse(res, 400, false, 'Status must be either active or inactive');
    return;
  }

  next();
};

export const validateUpdateTeacher = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const {
    employee_number,
    full_name,
    date_of_birth,
    gender,
    qualification,
    phone,
    joining_date,
    status,
  } = req.body;

  if (employee_number !== undefined && (typeof employee_number !== 'string' || !employee_number.trim())) {
    sendResponse(res, 400, false, 'Employee number cannot be empty');
    return;
  }

  if (full_name !== undefined && (typeof full_name !== 'string' || !full_name.trim())) {
    sendResponse(res, 400, false, 'Full name cannot be empty');
    return;
  }

  if (date_of_birth !== undefined && (!DATE_REGEX.test(date_of_birth) || isNaN(Date.parse(date_of_birth)))) {
    sendResponse(res, 400, false, 'A valid date of birth (YYYY-MM-DD) is required');
    return;
  }

  if (gender !== undefined && !VALID_GENDERS.includes(gender.toLowerCase().trim())) {
    sendResponse(res, 400, false, 'Gender must be one of: male, female, other');
    return;
  }

  if (qualification !== undefined && (typeof qualification !== 'string' || !qualification.trim())) {
    sendResponse(res, 400, false, 'Academic qualification cannot be empty');
    return;
  }

  if (phone !== undefined && (typeof phone !== 'string' || phone.trim().length < 7)) {
    sendResponse(res, 400, false, 'A valid contact phone number is required');
    return;
  }

  if (joining_date !== undefined && (!DATE_REGEX.test(joining_date) || isNaN(Date.parse(joining_date)))) {
    sendResponse(res, 400, false, 'A valid joining date (YYYY-MM-DD) is required');
    return;
  }

  if (status !== undefined && !VALID_STATUSES.includes(status.toLowerCase().trim())) {
    sendResponse(res, 400, false, 'Status must be either active or inactive');
    return;
  }

  next();
};

export const validateTeacherStatusUpdate = (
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
