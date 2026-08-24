import { Router } from 'express';
import { ResultsController } from '../controllers/results.controller.js';
import { authenticateToken } from '../middleware/auth.middleware.js';

const router = Router();

// All result routes require authentication
router.use(authenticateToken);

// GET /api/results/summary (Aggregate metrics)
router.get('/summary', ResultsController.getResultSummary);

// GET /api/results/student/:studentId (Student result card and subject-wise breakdown)
router.get('/student/:studentId', ResultsController.getStudentResults);

export default router;
