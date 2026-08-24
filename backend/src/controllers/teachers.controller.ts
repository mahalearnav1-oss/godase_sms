import { Request, Response, NextFunction } from 'express';
import { TeachersService } from '../services/teachers.service.js';
import { sendResponse } from '../utils/apiResponse.js';

export class TeachersController {
  /**
   * GET /api/teachers
   * List paginated teachers with search, status filtering, and sorting
   */
  public static async listTeachers(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { page, limit, search, status, sortBy, sortOrder } = req.query;

      const result = await TeachersService.getTeachers({
        page: page ? Number(page) : undefined,
        limit: limit ? Number(limit) : undefined,
        search: typeof search === 'string' ? search : undefined,
        status: status === 'active' || status === 'inactive' ? status : undefined,
        sortBy: typeof sortBy === 'string' ? (sortBy as any) : undefined,
        sortOrder: sortOrder === 'ASC' || sortOrder === 'DESC' ? sortOrder : undefined,
      });

      sendResponse(res, 200, true, 'Teachers retrieved successfully', result);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/teachers/:id
   * Get single teacher by ID
   */
  public static async getTeacher(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const id = Number(req.params.id);
      if (isNaN(id)) {
        sendResponse(res, 400, false, 'Invalid teacher ID parameter');
        return;
      }

      const teacher = await TeachersService.getTeacherById(id);
      if (!teacher) {
        sendResponse(res, 404, false, 'Teacher not found');
        return;
      }

      sendResponse(res, 200, true, 'Teacher details retrieved successfully', {
        teacher,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/teachers
   * Create a new teacher and linked user account
   */
  public static async createTeacher(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const teacher = await TeachersService.createTeacher(req.body);
      sendResponse(res, 201, true, 'Teacher created successfully', { teacher });
    } catch (error) {
      next(error);
    }
  }

  /**
   * PUT /api/teachers/:id
   * Update teacher details
   */
  public static async updateTeacher(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const id = Number(req.params.id);
      if (isNaN(id)) {
        sendResponse(res, 400, false, 'Invalid teacher ID parameter');
        return;
      }

      const teacher = await TeachersService.updateTeacher(id, req.body);
      sendResponse(res, 200, true, 'Teacher updated successfully', { teacher });
    } catch (error) {
      next(error);
    }
  }

  /**
   * PATCH /api/teachers/:id/status
   * Activate or deactivate a teacher
   */
  public static async updateStatus(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const id = Number(req.params.id);
      if (isNaN(id)) {
        sendResponse(res, 400, false, 'Invalid teacher ID parameter');
        return;
      }

      const { status } = req.body;
      const teacher = await TeachersService.updateTeacherStatus(id, status);

      sendResponse(
        res,
        200,
        true,
        `Teacher status successfully updated to ${status}`,
        { teacher }
      );
    } catch (error) {
      next(error);
    }
  }
}
