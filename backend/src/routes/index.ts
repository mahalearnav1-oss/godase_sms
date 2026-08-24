import { Router } from 'express';
import healthRoutes from './health.routes.js';
import authRoutes from './auth.routes.js';
import dashboardRoutes from './dashboard.routes.js';
import studentsRoutes from './students.routes.js';
import teachersRoutes from './teachers.routes.js';
import departmentsRoutes from './departments.routes.js';
import coursesRoutes from './courses.routes.js';
import classesRoutes from './classes.routes.js';
import subjectsRoutes from './subjects.routes.js';
import teacherAssignmentsRoutes from './teacherAssignments.routes.js';
import enrollmentsRoutes from './enrollments.routes.js';
import attendanceRoutes from './attendance.routes.js';
import examsRoutes from './exams.routes.js';
import marksRoutes from './marks.routes.js';
import resultsRoutes from './results.routes.js';
import timetableRoutes from './timetable.routes.js';
import noticesRoutes from './notices.routes.js';
import reportsRoutes from './reports.routes.js';
import settingsRoutes from './settings.routes.js';

const router = Router();

// Mount system routes
router.use('/health', healthRoutes);

// Mount authentication routes
router.use('/auth', authRoutes);

// Mount dashboard routes
router.use('/dashboard', dashboardRoutes);

// Mount student management routes
router.use('/students', studentsRoutes);

// Mount teacher management routes
router.use('/teachers', teachersRoutes);

// Mount academic structure routes
router.use('/departments', departmentsRoutes);
router.use('/courses', coursesRoutes);
router.use('/classes', classesRoutes);
router.use('/subjects', subjectsRoutes);
router.use('/teacher-assignments', teacherAssignmentsRoutes);

// Mount student enrollment routes
router.use('/enrollments', enrollmentsRoutes);

// Mount attendance management routes
router.use('/attendance', attendanceRoutes);

// Mount marks & results examination routes (Task 9)
router.use('/exams', examsRoutes);
router.use('/marks', marksRoutes);
router.use('/results', resultsRoutes);

// Mount timetable & notice board routes (Task 10)
router.use('/timetable', timetableRoutes);
router.use('/notices', noticesRoutes);

// Mount reports & settings routes (Final Task 10)
router.use('/reports', reportsRoutes);
router.use('/settings', settingsRoutes);

export default router;
