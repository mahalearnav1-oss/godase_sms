import { Router } from 'express';
import { CoursesController } from '../controllers/courses.controller.js';
import { authenticateToken, requireRole } from '../middleware/auth.middleware.js';
import {
  validateCreateCourse,
  validateUpdateCourse,
  validateAcademicStatusUpdate,
} from '../middleware/academic.validator.js';

const router = Router();

// Apply Admin-only authentication guard
router.use(authenticateToken, requireRole('admin'));

// GET /api/courses
router.get('/', CoursesController.listCourses);

// GET /api/courses/:id
router.get('/:id', CoursesController.getCourse);

// POST /api/courses
router.post('/', validateCreateCourse, CoursesController.createCourse);

// PUT /api/courses/:id
router.put('/:id', validateUpdateCourse, CoursesController.updateCourse);

// PATCH /api/courses/:id/status
router.patch(
  '/:id/status',
  validateAcademicStatusUpdate,
  CoursesController.updateStatus
);

export default router;
