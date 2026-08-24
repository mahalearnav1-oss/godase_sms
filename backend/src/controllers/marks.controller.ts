import { Request, Response } from 'express';
import { MarksService } from '../services/marks.service.js';
import { ApiResponse } from '../utils/apiResponse.js';
import { MarkFilters } from '../models/mark.model.js';

export class MarksController {
  static async listMarks(req: Request, res: Response): Promise<void> {
    try {
      const user = (req as any).user;
      const filters: MarkFilters = {
        examId: req.query.examId ? parseInt(req.query.examId as string, 10) : undefined,
        studentId: req.query.studentId ? parseInt(req.query.studentId as string, 10) : undefined,
        classId: req.query.classId ? parseInt(req.query.classId as string, 10) : undefined,
        subjectId: req.query.subjectId ? parseInt(req.query.subjectId as string, 10) : undefined,
      };

      const result = await MarksService.getMarks(filters, user?.role, user?.id);
      res.status(200).json({
        success: true,
        message: 'Marks retrieved successfully',
        data: result,
      } satisfies ApiResponse<typeof result>);
    } catch (error: any) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Internal server error',
      } satisfies ApiResponse<null>);
    }
  }

  static async getMark(req: Request, res: Response): Promise<void> {
    try {
      const user = (req as any).user;
      const id = parseInt(req.params.id, 10);
      if (isNaN(id)) {
        res.status(400).json({
          success: false,
          message: 'Invalid marks ID',
        } satisfies ApiResponse<null>);
        return;
      }

      const mark = await MarksService.getMarkById(id, user?.role, user?.id);
      res.status(200).json({
        success: true,
        message: 'Mark retrieved successfully',
        data: { mark },
      } satisfies ApiResponse<{ mark: typeof mark }>);
    } catch (error: any) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Internal server error',
      } satisfies ApiResponse<null>);
    }
  }

  static async createMark(req: Request, res: Response): Promise<void> {
    try {
      const user = (req as any).user;
      const mark = await MarksService.createMark(req.body, user.id, user.role);
      res.status(201).json({
        success: true,
        message: 'Marks recorded successfully',
        data: { mark },
      } satisfies ApiResponse<{ mark: typeof mark }>);
    } catch (error: any) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Internal server error',
      } satisfies ApiResponse<null>);
    }
  }

  static async createBulkMarks(req: Request, res: Response): Promise<void> {
    try {
      const user = (req as any).user;
      const result = await MarksService.createBulkMarks(req.body, user.id, user.role);
      res.status(201).json({
        success: true,
        message: result.message,
        data: result,
      } satisfies ApiResponse<typeof result>);
    } catch (error: any) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Internal server error',
      } satisfies ApiResponse<null>);
    }
  }

  static async updateMark(req: Request, res: Response): Promise<void> {
    try {
      const user = (req as any).user;
      const id = parseInt(req.params.id, 10);
      if (isNaN(id)) {
        res.status(400).json({
          success: false,
          message: 'Invalid marks ID',
        } satisfies ApiResponse<null>);
        return;
      }

      const mark = await MarksService.updateMark(id, req.body, user.id, user.role);
      res.status(200).json({
        success: true,
        message: 'Marks updated successfully',
        data: { mark },
      } satisfies ApiResponse<{ mark: typeof mark }>);
    } catch (error: any) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Internal server error',
      } satisfies ApiResponse<null>);
    }
  }
}

export default MarksController;
