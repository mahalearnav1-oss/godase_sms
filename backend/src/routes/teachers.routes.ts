import { Router } from 'express';
import { TeachersController } from '../controllers/teachers.controller.js';
import { authenticateToken, requireRole } from '../middleware/auth.middleware.js';
import {
  validateCreateTeacher,
  validateUpdateTeacher,
  validateTeacherStatusUpdate,
} from '../middleware/teachers.validator.js';

const router = Router();

// Apply Admin-only authentication guard to all teacher routes
router.use(authenticateToken, requireRole('admin'));

// GET /api/teachers - List paginated teachers
router.get('/', TeachersController.listTeachers);

// GET /api/teachers/:id - Get teacher details
router.get('/:id', TeachersController.getTeacher);

// POST /api/teachers - Create new teacher
router.post('/', validateCreateTeacher, TeachersController.createTeacher);

// PUT /api/teachers/:id - Update teacher details
router.put('/:id', validateUpdateTeacher, TeachersController.updateTeacher);

// PATCH /api/teachers/:id/status - Deactivate/Activate teacher
router.patch(
  '/:id/status',
  validateTeacherStatusUpdate,
  TeachersController.updateStatus
);

export default router;
