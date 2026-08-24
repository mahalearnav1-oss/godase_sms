import { Router } from 'express';
import { EnrollmentsController } from '../controllers/enrollments.controller.js';
import { authenticateToken, requireRole } from '../middleware/auth.middleware.js';
import {
  validateCreateEnrollment,
  validateTransferEnrollment,
  validateEnrollmentStatus,
} from '../middleware/enrollments.validator.js';

const router = Router();

// Apply Admin-only authentication guard
router.use(authenticateToken, requireRole('admin'));

// GET /api/enrollments
router.get('/', EnrollmentsController.listEnrollments);

// GET /api/enrollments/:id
router.get('/:id', EnrollmentsController.getEnrollment);

// POST /api/enrollments
router.post('/', validateCreateEnrollment, EnrollmentsController.createEnrollment);

// PUT /api/enrollments/:id (Transfer Student)
router.put('/:id', validateTransferEnrollment, EnrollmentsController.transferEnrollment);

// PATCH /api/enrollments/:id/status
router.patch(
  '/:id/status',
  validateEnrollmentStatus,
  EnrollmentsController.updateStatus
);

export default router;
