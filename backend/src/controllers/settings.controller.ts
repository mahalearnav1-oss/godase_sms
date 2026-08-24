import { Request, Response } from 'express';
import { SettingsService } from '../services/settings.service.js';
import { ApiResponse } from '../utils/apiResponse.js';

export class SettingsController {
  /**
   * GET /api/settings/system
   */
  static async getSystemSettings(req: Request, res: Response): Promise<void> {
    try {
      const settings = await SettingsService.getSystemSettings();
      res.status(200).json({
        success: true,
        message: 'System settings retrieved successfully',
        data: settings,
      } satisfies ApiResponse<typeof settings>);
    } catch (error: any) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Failed to retrieve system settings',
      } satisfies ApiResponse<null>);
    }
  }

  /**
   * PUT /api/settings/system
   */
  static async updateSystemSettings(req: Request, res: Response): Promise<void> {
    try {
      const updated = await SettingsService.updateSystemSettings({
        systemName: req.body.systemName,
        academicYear: req.body.academicYear,
      });

      res.status(200).json({
        success: true,
        message: 'System settings updated successfully',
        data: updated,
      } satisfies ApiResponse<typeof updated>);
    } catch (error: any) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Failed to update system settings',
      } satisfies ApiResponse<null>);
    }
  }

  /**
   * GET /api/settings/profile
   */
  static async getProfile(req: Request, res: Response): Promise<void> {
    try {
      const user = (req as any).user;
      const userId = user?.userId || user?.id;
      const profile = await SettingsService.getAdminProfile(userId);
      res.status(200).json({
        success: true,
        message: 'Admin profile retrieved successfully',
        data: profile,
      } satisfies ApiResponse<typeof profile>);
    } catch (error: any) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Failed to retrieve admin profile',
      } satisfies ApiResponse<null>);
    }
  }

  /**
   * PUT /api/settings/change-password
   */
  static async changePassword(req: Request, res: Response): Promise<void> {
    try {
      const user = (req as any).user;
      const userId = user?.userId || user?.id;
      const { currentPassword, newPassword } = req.body;
      await SettingsService.changePassword(userId, currentPassword, newPassword);

      res.status(200).json({
        success: true,
        message: 'Password changed successfully. Please remember your new password.',
        data: null,
      } satisfies ApiResponse<null>);
    } catch (error: any) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Failed to change password',
      } satisfies ApiResponse<null>);
    }
  }
}
