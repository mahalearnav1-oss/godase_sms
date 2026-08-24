import { Router } from 'express';
import { ExamsController } from '../controllers/exams.controller.js';
import { authenticateToken, requireRole } from '../middleware/auth.middleware.js';
import {
  validateCreateExam,
  validateUpdateExam,
  validateUpdateExamStatus,
  validateAddExamSubject,
  validateUpdateExamSubject,
} from '../middleware/exams.validator.js';

const router = Router();

// All exam routes require authentication
router.use(authenticateToken);

// Exam Subject configuration routes
router.get('/:examId/subjects', ExamsController.getExamSubjects);
router.post(
  '/:examId/subjects',
  requireRole('admin'),
  validateAddExamSubject,
  ExamsController.addExamSubject
);
router.put(
  '/:examId/subjects/:subjectId',
  requireRole('admin'),
  validateUpdateExamSubject,
  ExamsController.updateExamSubject
);
router.delete(
  '/:examId/subjects/:subjectId',
  requireRole('admin'),
  ExamsController.removeExamSubject
);

// Exam CRUD routes
router.get('/', ExamsController.listExams);
router.get('/:id', ExamsController.getExam);
router.post(
  '/',
  requireRole('admin'),
  validateCreateExam,
  ExamsController.createExam
);
router.put(
  '/:id',
  requireRole('admin'),
  validateUpdateExam,
  ExamsController.updateExam
);
router.patch(
  '/:id/status',
  requireRole('admin'),
  validateUpdateExamStatus,
  ExamsController.updateExamStatus
);

export default router;
