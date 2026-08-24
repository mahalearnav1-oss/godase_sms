import { Router } from 'express';
import { AttendanceController } from '../controllers/attendance.controller.js';
import { authenticateToken, requireRole } from '../middleware/auth.middleware.js';
import {
  validateCreateAttendance,
  validateBulkAttendance,
  validateUpdateAttendance,
} from '../middleware/attendance.validator.js';

const router = Router();

// All attendance routes require valid JWT authentication
router.use(authenticateToken);

// GET /api/attendance/summary (Must precede /:id to prevent parameter clash)
router.get('/summary', AttendanceController.getSummary);

// GET /api/attendance (List records with RBAC)
router.get('/', AttendanceController.listAttendance);

// GET /api/attendance/:id
router.get('/:id', AttendanceController.getAttendance);

// POST /api/attendance (Create single attendance record - Admin or Teacher)
router.post(
  '/',
  requireRole('admin', 'teacher'),
  validateCreateAttendance,
  AttendanceController.createAttendance
);

// POST /api/attendance/bulk (Create bulk attendance records - Admin or Teacher)
router.post(
  '/bulk',
  requireRole('admin', 'teacher'),
  validateBulkAttendance,
  AttendanceController.createBulkAttendance
);

// PUT /api/attendance/:id (Update status and remarks - Admin or Teacher)
router.put(
  '/:id',
  requireRole('admin', 'teacher'),
  validateUpdateAttendance,
  AttendanceController.updateAttendance
);

// DELETE /api/attendance/:id (Delete attendance record - Admin ONLY)
router.delete(
  '/:id',
  requireRole('admin'),
  AttendanceController.deleteAttendance
);

export default router;
