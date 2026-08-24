import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller.js';
import { validateLoginInput } from '../middleware/validator.middleware.js';
import { authenticateToken, requireRole } from '../middleware/auth.middleware.js';

const router = Router();

// Public auth endpoints
router.post('/login', validateLoginInput, AuthController.login);

// Protected auth endpoints
router.get('/me', authenticateToken, AuthController.getMe);

// Role-Based Access Control (RBAC) Verification Endpoints
router.get(
  '/test/admin',
  authenticateToken,
  requireRole('admin'),
  AuthController.testAdmin
);

router.get(
  '/test/teacher',
  authenticateToken,
  requireRole('teacher'),
  AuthController.testTeacher
);

router.get(
  '/test/student',
  authenticateToken,
  requireRole('student'),
  AuthController.testStudent
);

export default router;
