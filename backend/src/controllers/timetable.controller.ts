import { Request, Response } from 'express';
import { TimetableService } from '../services/timetable.service.js';
import { ApiResponse } from '../utils/apiResponse.js';
import { TimetableFilters } from '../models/timetable.model.js';

export class TimetableController {
  static async listTimetable(req: Request, res: Response): Promise<void> {
    try {
      const user = (req as any).user;
      const filters: TimetableFilters = {
        page: req.query.page ? parseInt(req.query.page as string, 10) : 1,
        limit: req.query.limit ? parseInt(req.query.limit as string, 10) : 100,
        classId: req.query.classId ? parseInt(req.query.classId as string, 10) : undefined,
        teacherId: req.query.teacherId ? parseInt(req.query.teacherId as string, 10) : undefined,
        subjectId: req.query.subjectId ? parseInt(req.query.subjectId as string, 10) : undefined,
        day: req.query.day as any,
        status: req.query.status as any,
        search: req.query.search as string,
      };

      const result = await TimetableService.getTimetable(filters, user?.role, user?.id);
      res.status(200).json({
        success: true,
        message: 'Timetable retrieved successfully',
        data: result,
      } satisfies ApiResponse<typeof result>);
    } catch (error: any) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Internal server error',
      } satisfies ApiResponse<null>);
    }
  }

  static async getTimetableSlot(req: Request, res: Response): Promise<void> {
    try {
      const user = (req as any).user;
      const id = parseInt(req.params.id, 10);
      if (isNaN(id)) {
        res.status(400).json({
          success: false,
          message: 'Invalid timetable slot ID',
        } satisfies ApiResponse<null>);
        return;
      }

      const slot = await TimetableService.getTimetableById(id, user?.role, user?.id);
      res.status(200).json({
        success: true,
        message: 'Timetable slot retrieved successfully',
        data: { slot },
      } satisfies ApiResponse<{ slot: typeof slot }>);
    } catch (error: any) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Internal server error',
      } satisfies ApiResponse<null>);
    }
  }

  static async createTimetableSlot(req: Request, res: Response): Promise<void> {
    try {
      const slot = await TimetableService.createTimetable(req.body);
      res.status(201).json({
        success: true,
        message: 'Timetable slot scheduled successfully',
        data: { slot },
      } satisfies ApiResponse<{ slot: typeof slot }>);
    } catch (error: any) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Internal server error',
      } satisfies ApiResponse<null>);
    }
  }

  static async updateTimetableSlot(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id, 10);
      if (isNaN(id)) {
        res.status(400).json({
          success: false,
          message: 'Invalid timetable slot ID',
        } satisfies ApiResponse<null>);
        return;
      }

      const slot = await TimetableService.updateTimetable(id, req.body);
      res.status(200).json({
        success: true,
        message: 'Timetable slot updated successfully',
        data: { slot },
      } satisfies ApiResponse<{ slot: typeof slot }>);
    } catch (error: any) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Internal server error',
      } satisfies ApiResponse<null>);
    }
  }

  static async deleteTimetableSlot(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id, 10);
      if (isNaN(id)) {
        res.status(400).json({
          success: false,
          message: 'Invalid timetable slot ID',
        } satisfies ApiResponse<null>);
        return;
      }

      await TimetableService.deleteTimetable(id);
      res.status(200).json({
        success: true,
        message: 'Timetable slot deleted successfully',
        data: null,
      } satisfies ApiResponse<null>);
    } catch (error: any) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Internal server error',
      } satisfies ApiResponse<null>);
    }
  }
}

export default TimetableController;
