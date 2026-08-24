import { Request, Response, NextFunction } from 'express';
import { DepartmentsService } from '../services/departments.service.js';
import { sendResponse } from '../utils/apiResponse.js';

export class DepartmentsController {
  public static async listDepartments(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { page, limit, search, status, sortBy, sortOrder } = req.query;

      const result = await DepartmentsService.getDepartments({
        page: page ? Number(page) : undefined,
        limit: limit ? Number(limit) : undefined,
        search: typeof search === 'string' ? search : undefined,
        status: status === 'active' || status === 'inactive' ? status : undefined,
        sortBy: typeof sortBy === 'string' ? (sortBy as any) : undefined,
        sortOrder: sortOrder === 'ASC' || sortOrder === 'DESC' ? sortOrder : undefined,
      });

      sendResponse(res, 200, true, 'Departments retrieved successfully', result);
    } catch (error) {
      next(error);
    }
  }

  public static async getDepartment(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const id = Number(req.params.id);
      if (isNaN(id)) {
        sendResponse(res, 400, false, 'Invalid department ID');
        return;
      }

      const department = await DepartmentsService.getDepartmentById(id);
      if (!department) {
        sendResponse(res, 404, false, 'Department not found');
        return;
      }

      sendResponse(res, 200, true, 'Department retrieved successfully', { department });
    } catch (error) {
      next(error);
    }
  }

  public static async createDepartment(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const department = await DepartmentsService.createDepartment(req.body);
      sendResponse(res, 201, true, 'Department created successfully', { department });
    } catch (error) {
      next(error);
    }
  }

  public static async updateDepartment(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const id = Number(req.params.id);
      if (isNaN(id)) {
        sendResponse(res, 400, false, 'Invalid department ID');
        return;
      }

      const department = await DepartmentsService.updateDepartment(id, req.body);
      sendResponse(res, 200, true, 'Department updated successfully', { department });
    } catch (error) {
      next(error);
    }
  }

  public static async updateStatus(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const id = Number(req.params.id);
      if (isNaN(id)) {
        sendResponse(res, 400, false, 'Invalid department ID');
        return;
      }

      const { status } = req.body;
      const department = await DepartmentsService.updateDepartmentStatus(id, status);
      sendResponse(res, 200, true, `Department status updated to ${status}`, { department });
    } catch (error) {
      next(error);
    }
  }
}
