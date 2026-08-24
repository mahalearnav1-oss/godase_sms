import { Request, Response } from 'express';
import { ReportsService } from '../services/reports.service.js';
import { ApiResponse } from '../utils/apiResponse.js';
import { ReportFilters } from '../models/report.model.js';

export class ReportsController {
  /**
   * GET /api/reports/summary
   */
  static async getSummary(req: Request, res: Response): Promise<void> {
    try {
      const filters: ReportFilters = {
        academicYear: req.query.academicYear as string,
        classId: req.query.classId ? Number(req.query.classId) : undefined,
        courseId: req.query.courseId ? Number(req.query.courseId) : undefined,
        subjectId: req.query.subjectId ? Number(req.query.subjectId) : undefined,
        startDate: req.query.startDate as string,
        endDate: req.query.endDate as string,
      };

      const summary = await ReportsService.getConsolidatedSummary(filters);

      res.status(200).json({
        success: true,
        message: 'Reports summary retrieved successfully',
        data: summary,
      } satisfies ApiResponse<typeof summary>);
    } catch (error: any) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Failed to retrieve reports summary',
      } satisfies ApiResponse<null>);
    }
  }

  /**
   * GET /api/reports/students/export
   */
  static async exportStudentsCsv(req: Request, res: Response): Promise<void> {
    try {
      const csv = await ReportsService.exportStudentsCsv();
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="students_report.csv"');
      res.status(200).send(csv);
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to export students CSV',
      } satisfies ApiResponse<null>);
    }
  }

  /**
   * GET /api/reports/attendance/export
   */
  static async exportAttendanceCsv(req: Request, res: Response): Promise<void> {
    try {
      const filters: ReportFilters = {
        classId: req.query.classId ? Number(req.query.classId) : undefined,
        subjectId: req.query.subjectId ? Number(req.query.subjectId) : undefined,
        startDate: req.query.startDate as string,
        endDate: req.query.endDate as string,
      };

      const csv = await ReportsService.exportAttendanceCsv(filters);
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="attendance_report.csv"');
      res.status(200).send(csv);
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to export attendance CSV',
      } satisfies ApiResponse<null>);
    }
  }

  /**
   * GET /api/reports/exams/export
   */
  static async exportExamsCsv(req: Request, res: Response): Promise<void> {
    try {
      const filters: ReportFilters = {
        academicYear: req.query.academicYear as string,
        classId: req.query.classId ? Number(req.query.classId) : undefined,
      };

      const csv = await ReportsService.exportExamResultsCsv(filters);
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="exam_results_report.csv"');
      res.status(200).send(csv);
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to export exam results CSV',
      } satisfies ApiResponse<null>);
    }
  }
}
