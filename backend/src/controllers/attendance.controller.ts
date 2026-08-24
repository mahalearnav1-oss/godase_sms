import { Request, Response, NextFunction } from 'express';
import { AttendanceService } from '../services/attendance.service.js';
import { sendResponse } from '../utils/apiResponse.js';

export class AttendanceController {
  public static async listAttendance(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const {
        page,
        limit,
        studentId,
        student_id,
        classId,
        class_id,
        subjectId,
        subject_id,
        date,
        attendanceDate,
        attendance_date,
        startDate,
        start_date,
        endDate,
        end_date,
        status,
        sortBy,
        sortOrder,
      } = req.query;

      const user = (req as any).user;
      if (!user) {
        sendResponse(res, 401, false, 'Unauthorized');
        return;
      }

      const result = await AttendanceService.getAttendance(
        {
          page: page ? Number(page) : undefined,
          limit: limit ? Number(limit) : undefined,
          studentId: studentId ? Number(studentId) : student_id ? Number(student_id) : undefined,
          classId: classId ? Number(classId) : class_id ? Number(class_id) : undefined,
          subjectId: subjectId ? Number(subjectId) : subject_id ? Number(subject_id) : undefined,
          date: typeof date === 'string' ? date : typeof attendanceDate === 'string' ? attendanceDate : typeof attendance_date === 'string' ? attendance_date : undefined,
          startDate: typeof startDate === 'string' ? startDate : typeof start_date === 'string' ? start_date : undefined,
          endDate: typeof endDate === 'string' ? endDate : typeof end_date === 'string' ? end_date : undefined,
          status: status === 'present' || status === 'absent' || status === 'late' ? status : undefined,
          sortBy: typeof sortBy === 'string' ? (sortBy as any) : undefined,
          sortOrder: sortOrder === 'ASC' || sortOrder === 'DESC' ? sortOrder : undefined,
        },
        user
      );

      sendResponse(res, 200, true, 'Attendance records retrieved successfully', result);
    } catch (error) {
      next(error);
    }
  }

  public static async getAttendance(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const id = Number(req.params.id);
      if (isNaN(id)) {
        sendResponse(res, 400, false, 'Invalid attendance ID');
        return;
      }

      const user = (req as any).user;
      const attendance = await AttendanceService.getAttendanceById(id, user);
      if (!attendance) {
        sendResponse(res, 404, false, 'Attendance record not found');
        return;
      }

      sendResponse(res, 200, true, 'Attendance record retrieved successfully', { attendance });
    } catch (error) {
      next(error);
    }
  }

  public static async getSummary(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const {
        studentId,
        student_id,
        classId,
        class_id,
        subjectId,
        subject_id,
        startDate,
        start_date,
        endDate,
        end_date,
      } = req.query;

      const user = (req as any).user;
      if (!user) {
        sendResponse(res, 401, false, 'Unauthorized');
        return;
      }

      const summary = await AttendanceService.getAttendanceSummary(
        {
          studentId: studentId ? Number(studentId) : student_id ? Number(student_id) : undefined,
          classId: classId ? Number(classId) : class_id ? Number(class_id) : undefined,
          subjectId: subjectId ? Number(subjectId) : subject_id ? Number(subject_id) : undefined,
          startDate: typeof startDate === 'string' ? startDate : typeof start_date === 'string' ? start_date : undefined,
          endDate: typeof endDate === 'string' ? endDate : typeof end_date === 'string' ? end_date : undefined,
        },
        user
      );

      sendResponse(res, 200, true, 'Attendance summary calculated successfully', summary);
    } catch (error) {
      next(error);
    }
  }

  public static async createAttendance(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const user = (req as any).user;
      if (user.role === 'student') {
        sendResponse(res, 403, false, 'Students are not allowed to mark attendance');
        return;
      }

      const attendance = await AttendanceService.createAttendance(req.body, user);
      sendResponse(res, 201, true, 'Attendance recorded successfully', { attendance });
    } catch (error) {
      next(error);
    }
  }

  public static async createBulkAttendance(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const user = (req as any).user;
      if (user.role === 'student') {
        sendResponse(res, 403, false, 'Students are not allowed to mark bulk attendance');
        return;
      }

      const result = await AttendanceService.createBulkAttendance(req.body, user);
      sendResponse(res, 201, true, result.message, result);
    } catch (error) {
      next(error);
    }
  }

  public static async updateAttendance(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const id = Number(req.params.id);
      if (isNaN(id)) {
        sendResponse(res, 400, false, 'Invalid attendance ID');
        return;
      }

      const user = (req as any).user;
      if (user.role === 'student') {
        sendResponse(res, 403, false, 'Students are not allowed to edit attendance');
        return;
      }

      const attendance = await AttendanceService.updateAttendance(id, req.body, user);
      sendResponse(res, 200, true, 'Attendance updated successfully', { attendance });
    } catch (error) {
      next(error);
    }
  }

  public static async deleteAttendance(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const id = Number(req.params.id);
      if (isNaN(id)) {
        sendResponse(res, 400, false, 'Invalid attendance ID');
        return;
      }

      const user = (req as any).user;
      await AttendanceService.deleteAttendance(id, user);
      sendResponse(res, 200, true, 'Attendance record deleted successfully');
    } catch (error) {
      next(error);
    }
  }
}
