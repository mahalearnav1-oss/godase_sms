import { Request, Response, NextFunction } from 'express';
import { HealthService } from '../services/health.service.js';
import { sendResponse } from '../utils/apiResponse.js';

export class HealthController {
  public static async checkHealth(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const details = await HealthService.getHealthStatus();
      sendResponse(res, 200, true, 'Student Management System API is running', details);
    } catch (error) {
      next(error);
    }
  }
}
