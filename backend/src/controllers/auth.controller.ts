import { Request, Response, NextFunction } from 'express';
import { AuthService } from '../services/auth.service.js';
import { sendResponse } from '../utils/apiResponse.js';

export class AuthController {
  /**
   * POST /api/auth/login
   * Authenticates user and returns JWT token + user details
   */
  public static async login(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { email, password } = req.body;
      const authData = await AuthService.login(email, password);

      sendResponse(res, 200, true, 'Login successful', authData);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/auth/me
   * Returns current authenticated user profile
   */
  public static async getMe(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      if (!req.user) {
        sendResponse(res, 401, false, 'Authentication required');
        return;
      }

      const user = await AuthService.getCurrentUser(req.user.id);
      sendResponse(res, 200, true, 'Current user profile retrieved', { user });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/auth/test/admin (RBAC Test)
   */
  public static testAdmin(req: Request, res: Response): void {
    sendResponse(res, 200, true, 'Admin authorization verified', {
      message: 'Access granted to Admin area',
      user: req.user,
    });
  }

  /**
   * GET /api/auth/test/teacher (RBAC Test)
   */
  public static testTeacher(req: Request, res: Response): void {
    sendResponse(res, 200, true, 'Teacher authorization verified', {
      message: 'Access granted to Teacher area',
      user: req.user,
    });
  }

  /**
   * GET /api/auth/test/student (RBAC Test)
   */
  public static testStudent(req: Request, res: Response): void {
    sendResponse(res, 200, true, 'Student authorization verified', {
      message: 'Access granted to Student area',
      user: req.user,
    });
  }
}
