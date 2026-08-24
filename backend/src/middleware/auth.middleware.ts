import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../utils/auth.utils.js';
import { AuthJwtPayload, UserRole } from '../models/user.model.js';
import { sendResponse } from '../utils/apiResponse.js';

// Extend Express Request interface to include user
declare global {
  namespace Express {
    interface Request {
      user?: AuthJwtPayload;
    }
  }
}

/**
 * Authentication Middleware: Validates Bearer JWT in Authorization header
 */
export const authenticateToken = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    sendResponse(
      res,
      401,
      false,
      'Access denied: No authorization token provided'
    );
    return;
  }

  const token = authHeader.split(' ')[1];
  if (!token) {
    sendResponse(
      res,
      401,
      false,
      'Access denied: Malformed authorization header'
    );
    return;
  }

  try {
    const decoded = verifyToken(token);
    req.user = decoded;
    next();
  } catch (error: any) {
    sendResponse(
      res,
      401,
      false,
      'Access denied: Invalid or expired token'
    );
  }
};

/**
 * Role-Based Authorization Middleware
 * Enforces that authenticated user possesses one of the allowed roles
 */
export const requireRole = (...allowedRoles: UserRole[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      sendResponse(
        res,
        401,
        false,
        'Authentication required before accessing this resource'
      );
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      sendResponse(
        res,
        403,
        false,
        `Access forbidden: Requires role [${allowedRoles.join(' | ')}]`
      );
      return;
    }

    next();
  };
};
