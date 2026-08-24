import { Router } from 'express';
import { TeacherAssignmentsController } from '../controllers/teacherAssignments.controller.js';
import { authenticateToken, requireRole } from '../middleware/auth.middleware.js';
import { validateCreateTeacherAssignment } from '../middleware/academic.validator.js';

const router = Router();

// Apply Admin-only authentication guard
router.use(authenticateToken, requireRole('admin'));

// GET /api/teacher-assignments
router.get('/', TeacherAssignmentsController.listAssignments);

// POST /api/teacher-assignments
router.post(
  '/',
  validateCreateTeacherAssignment,
  TeacherAssignmentsController.createAssignment
);

// DELETE /api/teacher-assignments/:id
router.delete('/:id', TeacherAssignmentsController.deleteAssignment);

export default router;
