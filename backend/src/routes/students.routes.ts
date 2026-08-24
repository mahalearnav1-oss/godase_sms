import { Router } from 'express';
import { StudentsController } from '../controllers/students.controller.js';
import { authenticateToken, requireRole } from '../middleware/auth.middleware.js';
import {
  validateCreateStudent,
  validateUpdateStudent,
  validateStatusUpdate,
} from '../middleware/students.validator.js';

const router = Router();

// Apply Admin-only authentication guard to all student routes
router.use(authenticateToken, requireRole('admin'));

// GET /api/students - List paginated students
router.get('/', StudentsController.listStudents);

// GET /api/students/:id - Get student details
router.get('/:id', StudentsController.getStudent);

// POST /api/students - Create new student
router.post('/', validateCreateStudent, StudentsController.createStudent);

// PUT /api/students/:id - Update student details
router.put('/:id', validateUpdateStudent, StudentsController.updateStudent);

// PATCH /api/students/:id/status - Deactivate/Activate student
router.patch(
  '/:id/status',
  validateStatusUpdate,
  StudentsController.updateStatus
);

export default router;
