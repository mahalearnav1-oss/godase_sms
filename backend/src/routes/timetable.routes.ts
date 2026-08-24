import { Router } from 'express';
import { TimetableController } from '../controllers/timetable.controller.js';
import { authenticateToken, requireRole } from '../middleware/auth.middleware.js';
import {
  validateCreateTimetable,
  validateUpdateTimetable,
} from '../middleware/timetable.validator.js';

const router = Router();

// All timetable routes require authentication
router.use(authenticateToken);

// GET /api/timetable (Filtered list with RBAC)
router.get('/', TimetableController.listTimetable);

// GET /api/timetable/:id
router.get('/:id', TimetableController.getTimetableSlot);

// POST /api/timetable (Admin only)
router.post(
  '/',
  requireRole('admin'),
  validateCreateTimetable,
  TimetableController.createTimetableSlot
);

// PUT /api/timetable/:id (Admin only)
router.put(
  '/:id',
  requireRole('admin'),
  validateUpdateTimetable,
  TimetableController.updateTimetableSlot
);

// DELETE /api/timetable/:id (Admin only)
router.delete(
  '/:id',
  requireRole('admin'),
  TimetableController.deleteTimetableSlot
);

export default router;
