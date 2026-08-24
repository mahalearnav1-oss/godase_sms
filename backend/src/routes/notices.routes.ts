import { Router } from 'express';
import { NoticesController } from '../controllers/notices.controller.js';
import { authenticateToken, requireRole } from '../middleware/auth.middleware.js';
import {
  validateCreateNotice,
  validateUpdateNotice,
  validateNoticeStatus,
} from '../middleware/notices.validator.js';

const router = Router();

// All notice routes require authentication
router.use(authenticateToken);

// GET /api/notices (Audience-filtered list)
router.get('/', NoticesController.listNotices);

// GET /api/notices/:id
router.get('/:id', NoticesController.getNotice);

// POST /api/notices (Admin only)
router.post(
  '/',
  requireRole('admin'),
  validateCreateNotice,
  NoticesController.createNotice
);

// PUT /api/notices/:id (Admin only)
router.put(
  '/:id',
  requireRole('admin'),
  validateUpdateNotice,
  NoticesController.updateNotice
);

// PATCH /api/notices/:id/status (Admin only)
router.patch(
  '/:id/status',
  requireRole('admin'),
  validateNoticeStatus,
  NoticesController.updateNoticeStatus
);

// DELETE /api/notices/:id (Admin only)
router.delete(
  '/:id',
  requireRole('admin'),
  NoticesController.deleteNotice
);

export default router;
