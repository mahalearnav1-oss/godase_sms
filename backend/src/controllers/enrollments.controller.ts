import { Request, Response, NextFunction } from 'express';
import { EnrollmentsService } from '../services/enrollments.service.js';
import { sendResponse } from '../utils/apiResponse.js';

export class EnrollmentsController {
  public static async listEnrollments(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const {
        page,
        limit,
        search,
        academicYear,
        academic_year,
        classId,
        class_id,
        courseId,
        course_id,
        status,
        sortBy,
        sortOrder,
      } = req.query;

      const result = await EnrollmentsService.getEnrollments({
        page: page ? Number(page) : undefined,
        limit: limit ? Number(limit) : undefined,
        search: typeof search === 'string' ? search : undefined,
        academicYear: typeof academicYear === 'string' ? academicYear : typeof academic_year === 'string' ? academic_year : undefined,
        classId: classId ? Number(classId) : class_id ? Number(class_id) : undefined,
        courseId: courseId ? Number(courseId) : course_id ? Number(course_id) : undefined,
        status: status === 'active' || status === 'completed' || status === 'cancelled' ? status : undefined,
        sortBy: typeof sortBy === 'string' ? (sortBy as any) : undefined,
        sortOrder: sortOrder === 'ASC' || sortOrder === 'DESC' ? sortOrder : undefined,
      });

      sendResponse(res, 200, true, 'Enrollments retrieved successfully', result);
    } catch (error) {
      next(error);
    }
  }

  public static async getEnrollment(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const id = Number(req.params.id);
      if (isNaN(id)) {
        sendResponse(res, 400, false, 'Invalid enrollment ID');
        return;
      }

      const enrollment = await EnrollmentsService.getEnrollmentById(id);
      if (!enrollment) {
        sendResponse(res, 404, false, 'Enrollment not found');
        return;
      }

      sendResponse(res, 200, true, 'Enrollment retrieved successfully', { enrollment });
    } catch (error) {
      next(error);
    }
  }

  public static async createEnrollment(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const enrollment = await EnrollmentsService.createEnrollment(req.body);
      sendResponse(res, 201, true, 'Student enrolled successfully', { enrollment });
    } catch (error) {
      next(error);
    }
  }

  public static async transferEnrollment(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const id = Number(req.params.id);
      if (isNaN(id)) {
        sendResponse(res, 400, false, 'Invalid enrollment ID');
        return;
      }

      const enrollment = await EnrollmentsService.transferStudent(id, req.body);
      sendResponse(res, 200, true, 'Student transferred successfully', { enrollment });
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
        sendResponse(res, 400, false, 'Invalid enrollment ID');
        return;
      }

      const { status } = req.body;
      const enrollment = await EnrollmentsService.updateEnrollmentStatus(id, status);
      sendResponse(res, 200, true, `Enrollment status updated to ${status}`, { enrollment });
    } catch (error) {
      next(error);
    }
  }
}
