import { Request, Response, NextFunction } from 'express';
import { SubjectsService } from '../services/subjects.service.js';
import { sendResponse } from '../utils/apiResponse.js';

export class SubjectsController {
  public static async listSubjects(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { page, limit, search, subject_type, status, sortBy, sortOrder } = req.query;

      const result = await SubjectsService.getSubjects({
        page: page ? Number(page) : undefined,
        limit: limit ? Number(limit) : undefined,
        search: typeof search === 'string' ? search : undefined,
        subject_type: subject_type === 'theory' || subject_type === 'practical' || subject_type === 'elective' ? subject_type : undefined,
        status: status === 'active' || status === 'inactive' ? status : undefined,
        sortBy: typeof sortBy === 'string' ? (sortBy as any) : undefined,
        sortOrder: sortOrder === 'ASC' || sortOrder === 'DESC' ? sortOrder : undefined,
      });

      sendResponse(res, 200, true, 'Subjects retrieved successfully', result);
    } catch (error) {
      next(error);
    }
  }

  public static async getSubject(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const id = Number(req.params.id);
      if (isNaN(id)) {
        sendResponse(res, 400, false, 'Invalid subject ID');
        return;
      }

      const subject = await SubjectsService.getSubjectById(id);
      if (!subject) {
        sendResponse(res, 404, false, 'Subject not found');
        return;
      }

      sendResponse(res, 200, true, 'Subject retrieved successfully', { subject });
    } catch (error) {
      next(error);
    }
  }

  public static async createSubject(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const subject = await SubjectsService.createSubject(req.body);
      sendResponse(res, 201, true, 'Subject created successfully', { subject });
    } catch (error) {
      next(error);
    }
  }

  public static async updateSubject(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const id = Number(req.params.id);
      if (isNaN(id)) {
        sendResponse(res, 400, false, 'Invalid subject ID');
        return;
      }

      const subject = await SubjectsService.updateSubject(id, req.body);
      sendResponse(res, 200, true, 'Subject updated successfully', { subject });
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
        sendResponse(res, 400, false, 'Invalid subject ID');
        return;
      }

      const { status } = req.body;
      const subject = await SubjectsService.updateSubjectStatus(id, status);
      sendResponse(res, 200, true, `Subject status updated to ${status}`, { subject });
    } catch (error) {
      next(error);
    }
  }
}
