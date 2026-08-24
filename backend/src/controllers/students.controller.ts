import { Request, Response, NextFunction } from 'express';
import { StudentsService } from '../services/students.service.js';
import { sendResponse } from '../utils/apiResponse.js';

export class StudentsController {
  /**
   * GET /api/students
   * List paginated students with search, status filtering, and sorting
   */
  public static async listStudents(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { page, limit, search, status, sortBy, sortOrder } = req.query;

      const result = await StudentsService.getStudents({
        page: page ? Number(page) : undefined,
        limit: limit ? Number(limit) : undefined,
        search: typeof search === 'string' ? search : undefined,
        status: status === 'active' || status === 'inactive' ? status : undefined,
        sortBy: typeof sortBy === 'string' ? (sortBy as any) : undefined,
        sortOrder: sortOrder === 'ASC' || sortOrder === 'DESC' ? sortOrder : undefined,
      });

      sendResponse(res, 200, true, 'Students retrieved successfully', result);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/students/:id
   * Get single student by ID
   */
  public static async getStudent(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const id = Number(req.params.id);
      if (isNaN(id)) {
        sendResponse(res, 400, false, 'Invalid student ID parameter');
        return;
      }

      const student = await StudentsService.getStudentById(id);
      if (!student) {
        sendResponse(res, 404, false, 'Student not found');
        return;
      }

      sendResponse(res, 200, true, 'Student details retrieved successfully', {
        student,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/students
   * Create a new student and linked user account
   */
  public static async createStudent(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const student = await StudentsService.createStudent(req.body);
      sendResponse(res, 201, true, 'Student created successfully', { student });
    } catch (error) {
      next(error);
    }
  }

  /**
   * PUT /api/students/:id
   * Update student details
   */
  public static async updateStudent(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const id = Number(req.params.id);
      if (isNaN(id)) {
        sendResponse(res, 400, false, 'Invalid student ID parameter');
        return;
      }

      const student = await StudentsService.updateStudent(id, req.body);
      sendResponse(res, 200, true, 'Student updated successfully', { student });
    } catch (error) {
      next(error);
    }
  }

  /**
   * PATCH /api/students/:id/status
   * Activate or deactivate a student
   */
  public static async updateStatus(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const id = Number(req.params.id);
      if (isNaN(id)) {
        sendResponse(res, 400, false, 'Invalid student ID parameter');
        return;
      }

      const { status } = req.body;
      const student = await StudentsService.updateStudentStatus(id, status);

      sendResponse(
        res,
        200,
        true,
        `Student status successfully updated to ${status}`,
        { student }
      );
    } catch (error) {
      next(error);
    }
  }
}
