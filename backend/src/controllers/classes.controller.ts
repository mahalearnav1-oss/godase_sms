import { Request, Response, NextFunction } from 'express';
import { ClassesService } from '../services/classes.service.js';
import { sendResponse } from '../utils/apiResponse.js';

export class ClassesController {
  public static async listClasses(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { page, limit, search, course_id, academic_year, semester, status, sortBy, sortOrder } = req.query;

      const result = await ClassesService.getClasses({
        page: page ? Number(page) : undefined,
        limit: limit ? Number(limit) : undefined,
        search: typeof search === 'string' ? search : undefined,
        course_id: course_id ? Number(course_id) : undefined,
        academic_year: typeof academic_year === 'string' ? academic_year : undefined,
        semester: semester ? Number(semester) : undefined,
        status: status === 'active' || status === 'inactive' ? status : undefined,
        sortBy: typeof sortBy === 'string' ? (sortBy as any) : undefined,
        sortOrder: sortOrder === 'ASC' || sortOrder === 'DESC' ? sortOrder : undefined,
      });

      sendResponse(res, 200, true, 'Classes retrieved successfully', result);
    } catch (error) {
      next(error);
    }
  }

  public static async getClass(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const id = Number(req.params.id);
      if (isNaN(id)) {
        sendResponse(res, 400, false, 'Invalid class ID');
        return;
      }

      const classEntity = await ClassesService.getClassById(id);
      if (!classEntity) {
        sendResponse(res, 404, false, 'Class not found');
        return;
      }

      sendResponse(res, 200, true, 'Class retrieved successfully', { class: classEntity });
    } catch (error) {
      next(error);
    }
  }

  public static async createClass(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const classEntity = await ClassesService.createClass(req.body);
      sendResponse(res, 201, true, 'Class created successfully', { class: classEntity });
    } catch (error) {
      next(error);
    }
  }

  public static async updateClass(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const id = Number(req.params.id);
      if (isNaN(id)) {
        sendResponse(res, 400, false, 'Invalid class ID');
        return;
      }

      const classEntity = await ClassesService.updateClass(id, req.body);
      sendResponse(res, 200, true, 'Class updated successfully', { class: classEntity });
    } catch (error) {
      next(error);
    }
  }

  public static async updateStatus(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const id = Number(req.params.id);
      if (isNaN(id)) {
        sendResponse(res, 400, false, 'Invalid class ID');
        return;
      }

      const { status } = req.body;
      const classEntity = await ClassesService.updateClassStatus(id, status);
      sendResponse(res, 200, true, `Class status updated to ${status}`, { class: classEntity });
    } catch (error) {
      next(error);
    }
  }
}
