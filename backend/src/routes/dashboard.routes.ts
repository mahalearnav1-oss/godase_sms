import { Router } from 'express';
import { DashboardController } from '../controllers/dashboard.controller.js';
import { authenticateToken, requireRole } from '../middleware/auth.middleware.js';

const router = Router();

// GET /api/dashboard/admin (Admin only)
router.get(
  '/admin',
  authenticateToken,
  requireRole('admin'),
  DashboardController.getAdminDashboard
);

export default router;
