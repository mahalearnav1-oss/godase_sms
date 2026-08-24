import { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger.js';
import { sendResponse } from '../utils/apiResponse.js';

export interface AppError extends Error {
  statusCode?: number;
}

export const errorHandler = (
  err: AppError,
  req: Request,
  res: Response,
  _next: NextFunction
): void => {
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  logger.error(`[${req.method}] ${req.originalUrl} - Error: ${message}`, {
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
  });

  sendResponse(
    res,
    statusCode,
    false,
    message,
    undefined,
    process.env.NODE_ENV === 'development' ? err.stack : undefined
  );
};
