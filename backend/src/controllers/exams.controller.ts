import { Request, Response } from 'express';
import { ExamsService } from '../services/exams.service.js';
import { ApiResponse } from '../utils/apiResponse.js';
import { ExamFilters, ExamStatus } from '../models/exam.model.js';

export class ExamsController {
  static async listExams(req: Request, res: Response): Promise<void> {
    try {
      const user = (req as any).user;
      const filters: ExamFilters = {
        page: req.query.page ? parseInt(req.query.page as string, 10) : 1,
        limit: req.query.limit ? parseInt(req.query.limit as string, 10) : 10,
        classId: req.query.classId ? parseInt(req.query.classId as string, 10) : undefined,
        academicYear: req.query.academicYear as string,
        examType: req.query.examType as any,
        status: req.query.status as any,
        search: req.query.search as string,
      };

      const result = await ExamsService.getExams(filters, user?.role, user?.id);
      res.status(200).json({
        success: true,
        message: 'Exams retrieved successfully',
        data: result,
      } satisfies ApiResponse<typeof result>);
    } catch (error: any) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Internal server error',
      } satisfies ApiResponse<null>);
    }
  }

  static async getExam(req: Request, res: Response): Promise<void> {
    try {
      const user = (req as any).user;
      const id = parseInt(req.params.id, 10);
      if (isNaN(id)) {
        res.status(400).json({
          success: false,
          message: 'Invalid exam ID',
        } satisfies ApiResponse<null>);
        return;
      }

      const exam = await ExamsService.getExamById(id, user?.role, user?.id);
      res.status(200).json({
        success: true,
        message: 'Exam retrieved successfully',
        data: { exam },
      } satisfies ApiResponse<{ exam: typeof exam }>);
    } catch (error: any) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Internal server error',
      } satisfies ApiResponse<null>);
    }
  }

  static async createExam(req: Request, res: Response): Promise<void> {
    try {
      const exam = await ExamsService.createExam(req.body);
      res.status(201).json({
        success: true,
        message: 'Exam created successfully',
        data: { exam },
      } satisfies ApiResponse<{ exam: typeof exam }>);
    } catch (error: any) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Internal server error',
      } satisfies ApiResponse<null>);
    }
  }

  static async updateExam(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id, 10);
      if (isNaN(id)) {
        res.status(400).json({
          success: false,
          message: 'Invalid exam ID',
        } satisfies ApiResponse<null>);
        return;
      }

      const exam = await ExamsService.updateExam(id, req.body);
      res.status(200).json({
        success: true,
        message: 'Exam updated successfully',
        data: { exam },
      } satisfies ApiResponse<{ exam: typeof exam }>);
    } catch (error: any) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Internal server error',
      } satisfies ApiResponse<null>);
    }
  }

  static async updateExamStatus(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id, 10);
      if (isNaN(id)) {
        res.status(400).json({
          success: false,
          message: 'Invalid exam ID',
        } satisfies ApiResponse<null>);
        return;
      }

      const { status } = req.body as { status: ExamStatus };
      const exam = await ExamsService.updateExamStatus(id, status);
      res.status(200).json({
        success: true,
        message: `Exam status updated to ${status}`,
        data: { exam },
      } satisfies ApiResponse<{ exam: typeof exam }>);
    } catch (error: any) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Internal server error',
      } satisfies ApiResponse<null>);
    }
  }

  static async getExamSubjects(req: Request, res: Response): Promise<void> {
    try {
      const user = (req as any).user;
      const examId = parseInt(req.params.examId || req.params.id, 10);
      if (isNaN(examId)) {
        res.status(400).json({
          success: false,
          message: 'Invalid exam ID',
        } satisfies ApiResponse<null>);
        return;
      }

      const subjects = await ExamsService.getExamSubjects(examId, user?.role, user?.id);
      res.status(200).json({
        success: true,
        message: 'Exam subjects retrieved successfully',
        data: { subjects },
      } satisfies ApiResponse<{ subjects: typeof subjects }>);
    } catch (error: any) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Internal server error',
      } satisfies ApiResponse<null>);
    }
  }

  static async addExamSubject(req: Request, res: Response): Promise<void> {
    try {
      const examId = parseInt(req.params.examId || req.params.id, 10);
      if (isNaN(examId)) {
        res.status(400).json({
          success: false,
          message: 'Invalid exam ID',
        } satisfies ApiResponse<null>);
        return;
      }

      const subject = await ExamsService.addExamSubject(examId, req.body);
      res.status(201).json({
        success: true,
        message: 'Subject added to exam successfully',
        data: { subject },
      } satisfies ApiResponse<{ subject: typeof subject }>);
    } catch (error: any) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Internal server error',
      } satisfies ApiResponse<null>);
    }
  }

  static async updateExamSubject(req: Request, res: Response): Promise<void> {
    try {
      const examId = parseInt(req.params.examId, 10);
      const subjectId = parseInt(req.params.subjectId, 10);
      if (isNaN(examId) || isNaN(subjectId)) {
        res.status(400).json({
          success: false,
          message: 'Invalid exam ID or subject ID',
        } satisfies ApiResponse<null>);
        return;
      }

      const subject = await ExamsService.updateExamSubject(examId, subjectId, req.body);
      res.status(200).json({
        success: true,
        message: 'Exam subject marks updated successfully',
        data: { subject },
      } satisfies ApiResponse<{ subject: typeof subject }>);
    } catch (error: any) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Internal server error',
      } satisfies ApiResponse<null>);
    }
  }

  static async removeExamSubject(req: Request, res: Response): Promise<void> {
    try {
      const examId = parseInt(req.params.examId, 10);
      const subjectId = parseInt(req.params.subjectId, 10);
      if (isNaN(examId) || isNaN(subjectId)) {
        res.status(400).json({
          success: false,
          message: 'Invalid exam ID or subject ID',
        } satisfies ApiResponse<null>);
        return;
      }

      await ExamsService.removeExamSubject(examId, subjectId);
      res.status(200).json({
        success: true,
        message: 'Subject removed from examination successfully',
        data: null,
      } satisfies ApiResponse<null>);
    } catch (error: any) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Internal server error',
      } satisfies ApiResponse<null>);
    }
  }
}

export default ExamsController;
