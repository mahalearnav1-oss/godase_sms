import { Request, Response, NextFunction } from 'express';
import { sendResponse } from '../utils/apiResponse.js';

export const notFoundHandler = (
  req: Request,
  res: Response,
  _next: NextFunction
): void => {
  sendResponse(
    res,
    404,
    false,
    `Route not found: [${req.method}] ${req.originalUrl}`
  );
};
