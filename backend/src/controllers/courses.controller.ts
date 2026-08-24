import { Request, Response, NextFunction } from 'express';
import { CoursesService } from '../services/courses.service.js';
import { sendResponse } from '../utils/apiResponse.js';

export class CoursesController {
  public static async listCourses(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { page, limit, search, department_id, status, sortBy, sortOrder } = req.query;

      const result = await CoursesService.getCourses({
        page: page ? Number(page) : undefined,
        limit: limit ? Number(limit) : undefined,
        search: typeof search === 'string' ? search : undefined,
        department_id: department_id ? Number(department_id) : undefined,
        status: status === 'active' || status === 'inactive' ? status : undefined,
        sortBy: typeof sortBy === 'string' ? (sortBy as any) : undefined,
        sortOrder: sortOrder === 'ASC' || sortOrder === 'DESC' ? sortOrder : undefined,
      });

      sendResponse(res, 200, true, 'Courses retrieved successfully', result);
    } catch (error) {
      next(error);
    }
  }

  public static async getCourse(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const id = Number(req.params.id);
      if (isNaN(id)) {
        sendResponse(res, 400, false, 'Invalid course ID');
        return;
      }

      const course = await CoursesService.getCourseById(id);
      if (!course) {
        sendResponse(res, 404, false, 'Course not found');
        return;
      }

      sendResponse(res, 200, true, 'Course retrieved successfully', { course });
    } catch (error) {
      next(error);
    }
  }

  public static async createCourse(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const course = await CoursesService.createCourse(req.body);
      sendResponse(res, 201, true, 'Course created successfully', { course });
    } catch (error) {
      next(error);
    }
  }

  public static async updateCourse(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const id = Number(req.params.id);
      if (isNaN(id)) {
        sendResponse(res, 400, false, 'Invalid course ID');
        return;
      }

      const course = await CoursesService.updateCourse(id, req.body);
      sendResponse(res, 200, true, 'Course updated successfully', { course });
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
        sendResponse(res, 400, false, 'Invalid course ID');
        return;
      }

      const { status } = req.body;
      const course = await CoursesService.updateCourseStatus(id, status);
      sendResponse(res, 200, true, `Course status updated to ${status}`, { course });
    } catch (error) {
      next(error);
    }
  }
}
