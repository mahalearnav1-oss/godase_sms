import { Router } from 'express';
import { SubjectsController } from '../controllers/subjects.controller.js';
import { authenticateToken, requireRole } from '../middleware/auth.middleware.js';
import {
  validateCreateSubject,
  validateUpdateSubject,
  validateAcademicStatusUpdate,
} from '../middleware/academic.validator.js';

const router = Router();

// Apply Admin-only authentication guard
router.use(authenticateToken, requireRole('admin'));

// GET /api/subjects
router.get('/', SubjectsController.listSubjects);

// GET /api/subjects/:id
router.get('/:id', SubjectsController.getSubject);

// POST /api/subjects
router.post('/', validateCreateSubject, SubjectsController.createSubject);

// PUT /api/subjects/:id
router.put('/:id', validateUpdateSubject, SubjectsController.updateSubject);

// PATCH /api/subjects/:id/status
router.patch(
  '/:id/status',
  validateAcademicStatusUpdate,
  SubjectsController.updateStatus
);

export default router;
