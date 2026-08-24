import { Request, Response, NextFunction } from 'express';
import { DashboardService } from '../services/dashboard.service.js';
import { sendResponse } from '../utils/apiResponse.js';

export class DashboardController {
  /**
   * GET /api/dashboard/admin
   * Retrieves summary statistics for the admin dashboard
   */
  public static async getAdminDashboard(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const stats = await DashboardService.getAdminStats();
      sendResponse(
        res,
        200,
        true,
        'Admin dashboard statistics retrieved successfully',
        stats
      );
    } catch (error) {
      next(error);
    }
  }
}
