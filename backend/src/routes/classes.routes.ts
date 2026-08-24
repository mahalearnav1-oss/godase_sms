import { Router } from 'express';
import { ClassesController } from '../controllers/classes.controller.js';
import { authenticateToken, requireRole } from '../middleware/auth.middleware.js';
import {
  validateCreateClass,
  validateUpdateClass,
  validateAcademicStatusUpdate,
} from '../middleware/academic.validator.js';

const router = Router();

// Apply Admin-only authentication guard
router.use(authenticateToken, requireRole('admin'));

// GET /api/classes
router.get('/', ClassesController.listClasses);

// GET /api/classes/:id
router.get('/:id', ClassesController.getClass);

// POST /api/classes
router.post('/', validateCreateClass, ClassesController.createClass);

// PUT /api/classes/:id
router.put('/:id', validateUpdateClass, ClassesController.updateClass);

// PATCH /api/classes/:id/status
router.patch(
  '/:id/status',
  validateAcademicStatusUpdate,
  ClassesController.updateStatus
);

export default router;
