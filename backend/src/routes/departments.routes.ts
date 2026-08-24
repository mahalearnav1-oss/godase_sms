import { Router } from 'express';
import { DepartmentsController } from '../controllers/departments.controller.js';
import { authenticateToken, requireRole } from '../middleware/auth.middleware.js';
import {
  validateCreateDepartment,
  validateUpdateDepartment,
  validateAcademicStatusUpdate,
} from '../middleware/academic.validator.js';

const router = Router();

// Apply Admin-only authentication guard
router.use(authenticateToken, requireRole('admin'));

// GET /api/departments
router.get('/', DepartmentsController.listDepartments);

// GET /api/departments/:id
router.get('/:id', DepartmentsController.getDepartment);

// POST /api/departments
router.post('/', validateCreateDepartment, DepartmentsController.createDepartment);

// PUT /api/departments/:id
router.put('/:id', validateUpdateDepartment, DepartmentsController.updateDepartment);

// PATCH /api/departments/:id/status
router.patch(
  '/:id/status',
  validateAcademicStatusUpdate,
  DepartmentsController.updateStatus
);

export default router;
