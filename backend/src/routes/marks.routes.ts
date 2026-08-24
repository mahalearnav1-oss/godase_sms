import { Router } from 'express';
import { MarksController } from '../controllers/marks.controller.js';
import { authenticateToken, requireRole } from '../middleware/auth.middleware.js';
import {
  validateCreateMark,
  validateBulkMarks,
  validateUpdateMark,
} from '../middleware/marks.validator.js';

const router = Router();

// All marks routes require authentication
router.use(authenticateToken);

// GET /api/marks (Filtered list with RBAC)
router.get('/', MarksController.listMarks);

// GET /api/marks/:id
router.get('/:id', MarksController.getMark);

// POST /api/marks (Admin or Teacher)
router.post(
  '/',
  requireRole('admin', 'teacher'),
  validateCreateMark,
  MarksController.createMark
);

// POST /api/marks/bulk (Admin or Teacher transactional bulk entry)
router.post(
  '/bulk',
  requireRole('admin', 'teacher'),
  validateBulkMarks,
  MarksController.createBulkMarks
);

// PUT /api/marks/:id (Admin or Teacher)
router.put(
  '/:id',
  requireRole('admin', 'teacher'),
  validateUpdateMark,
  MarksController.updateMark
);

export default router;
