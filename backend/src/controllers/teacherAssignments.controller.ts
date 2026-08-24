import { Request, Response, NextFunction } from 'express';
import { TeacherAssignmentsService } from '../services/teacherAssignments.service.js';
import { sendResponse } from '../utils/apiResponse.js';

export class TeacherAssignmentsController {
  public static async listAssignments(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { teacher_id, subject_id, class_id, search } = req.query;

      const assignments = await TeacherAssignmentsService.getAssignments({
        teacher_id: teacher_id ? Number(teacher_id) : undefined,
        subject_id: subject_id ? Number(subject_id) : undefined,
        class_id: class_id ? Number(class_id) : undefined,
        search: typeof search === 'string' ? search : undefined,
      });

      sendResponse(res, 200, true, 'Teacher assignments retrieved successfully', {
        assignments,
      });
    } catch (error) {
      next(error);
    }
  }

  public static async createAssignment(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const assignment = await TeacherAssignmentsService.createAssignment(req.body);
      sendResponse(res, 201, true, 'Teacher assigned to subject and class successfully', {
        assignment,
      });
    } catch (error) {
      next(error);
    }
  }

  public static async deleteAssignment(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const id = Number(req.params.id);
      if (isNaN(id)) {
        sendResponse(res, 400, false, 'Invalid assignment ID');
        return;
      }

      await TeacherAssignmentsService.deleteAssignment(id);
      sendResponse(res, 200, true, 'Teacher assignment removed successfully');
    } catch (error) {
      next(error);
    }
  }
}
