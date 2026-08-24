import { Request, Response } from 'express';
import { NoticesService } from '../services/notices.service.js';
import { ApiResponse } from '../utils/apiResponse.js';
import { NoticeFilters, NoticeStatus } from '../models/notice.model.js';

export class NoticesController {
  static async listNotices(req: Request, res: Response): Promise<void> {
    try {
      const user = (req as any).user;
      const filters: NoticeFilters = {
        page: req.query.page ? parseInt(req.query.page as string, 10) : 1,
        limit: req.query.limit ? parseInt(req.query.limit as string, 10) : 10,
        category: req.query.category as any,
        target_audience: (req.query.target_audience || req.query.audience) as any,
        audience: (req.query.target_audience || req.query.audience) as any,
        priority: req.query.priority as any,
        status: req.query.status as any,
        search: req.query.search as string,
      };

      const result = await NoticesService.getNotices(filters, user?.role);
      res.status(200).json({
        success: true,
        message: 'Notices retrieved successfully',
        data: result,
      } satisfies ApiResponse<typeof result>);
    } catch (error: any) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Internal server error',
      } satisfies ApiResponse<null>);
    }
  }

  static async getNotice(req: Request, res: Response): Promise<void> {
    try {
      const user = (req as any).user;
      const id = parseInt(req.params.id, 10);
      if (isNaN(id)) {
        res.status(400).json({
          success: false,
          message: 'Invalid notice ID',
        } satisfies ApiResponse<null>);
        return;
      }

      const notice = await NoticesService.getNoticeById(id, user?.role);
      res.status(200).json({
        success: true,
        message: 'Notice retrieved successfully',
        data: { notice },
      } satisfies ApiResponse<{ notice: typeof notice }>);
    } catch (error: any) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Internal server error',
      } satisfies ApiResponse<null>);
    }
  }

  static async createNotice(req: Request, res: Response): Promise<void> {
    try {
      const user = (req as any).user;
      const userId = user?.userId || user?.id;
      const notice = await NoticesService.createNotice(req.body, userId);
      res.status(201).json({
        success: true,
        message: 'Notice created successfully',
        data: { notice },
      } satisfies ApiResponse<{ notice: typeof notice }>);
    } catch (error: any) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Internal server error',
      } satisfies ApiResponse<null>);
    }
  }

  static async updateNotice(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id, 10);
      if (isNaN(id)) {
        res.status(400).json({
          success: false,
          message: 'Invalid notice ID',
        } satisfies ApiResponse<null>);
        return;
      }

      const notice = await NoticesService.updateNotice(id, req.body);
      res.status(200).json({
        success: true,
        message: 'Notice updated successfully',
        data: { notice },
      } satisfies ApiResponse<{ notice: typeof notice }>);
    } catch (error: any) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Internal server error',
      } satisfies ApiResponse<null>);
    }
  }

  static async updateNoticeStatus(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id, 10);
      if (isNaN(id)) {
        res.status(400).json({
          success: false,
          message: 'Invalid notice ID',
        } satisfies ApiResponse<null>);
        return;
      }

      const { status } = req.body as { status: NoticeStatus };
      const notice = await NoticesService.updateStatus(id, status);
      res.status(200).json({
        success: true,
        message: `Notice status updated to ${status}`,
        data: { notice },
      } satisfies ApiResponse<{ notice: typeof notice }>);
    } catch (error: any) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Internal server error',
      } satisfies ApiResponse<null>);
    }
  }

  static async deleteNotice(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id, 10);
      if (isNaN(id)) {
        res.status(400).json({
          success: false,
          message: 'Invalid notice ID',
        } satisfies ApiResponse<null>);
        return;
      }

      await NoticesService.deleteNotice(id);
      res.status(200).json({
        success: true,
        message: 'Notice deleted successfully',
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

export default NoticesController;
