import { Router } from 'express';
import { ReportsController } from '../controllers/reports.controller.js';
import { authenticateToken, requireRole } from '../middleware/auth.middleware.js';

const router = Router();

// All reports routes are Admin only
router.use(authenticateToken);
router.use(requireRole('admin'));

router.get('/summary', ReportsController.getSummary);
router.get('/students/export', ReportsController.exportStudentsCsv);
router.get('/attendance/export', ReportsController.exportAttendanceCsv);
router.get('/exams/export', ReportsController.exportExamsCsv);

export default router;
