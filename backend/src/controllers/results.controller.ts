import { Request, Response } from 'express';
import { ResultsService } from '../services/results.service.js';
import { ApiResponse } from '../utils/apiResponse.js';

export class ResultsController {
  static async getStudentResults(req: Request, res: Response): Promise<void> {
    try {
      const user = (req as any).user;
      const studentId = parseInt(req.params.studentId, 10);
      const examId = req.query.examId ? parseInt(req.query.examId as string, 10) : undefined;

      if (isNaN(studentId)) {
        res.status(400).json({
          success: false,
          message: 'Invalid student ID',
        } satisfies ApiResponse<null>);
        return;
      }

      const results = await ResultsService.getStudentResults(studentId, examId, user?.role, user?.id);
      
      // If single exam query requested, return that result directly or 404
      if (examId && results.length > 0) {
        res.status(200).json({
          success: true,
          message: 'Student exam result retrieved successfully',
          data: { result: results[0] },
        } satisfies ApiResponse<{ result: typeof results[0] }>);
        return;
      }

      res.status(200).json({
        success: true,
        message: 'Student results retrieved successfully',
        data: { results },
      } satisfies ApiResponse<{ results: typeof results }>);
    } catch (error: any) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Internal server error',
      } satisfies ApiResponse<null>);
    }
  }

  static async getResultSummary(req: Request, res: Response): Promise<void> {
    try {
      const user = (req as any).user;
      const examId = req.query.examId ? parseInt(req.query.examId as string, 10) : undefined;
      const classId = req.query.classId ? parseInt(req.query.classId as string, 10) : undefined;
      const studentId = req.query.studentId ? parseInt(req.query.studentId as string, 10) : undefined;

      const summary = await ResultsService.getResultSummary(
        { examId, classId, studentId },
        user?.role,
        user?.id
      );

      res.status(200).json({
        success: true,
        message: 'Result summary metrics calculated successfully',
        data: summary,
      } satisfies ApiResponse<typeof summary>);
    } catch (error: any) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Internal server error',
      } satisfies ApiResponse<null>);
    }
  }
}

export default ResultsController;
