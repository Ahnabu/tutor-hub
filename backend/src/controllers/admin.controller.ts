import { Request, Response, NextFunction } from 'express';
import { AdminService } from '../services/admin.service.js';
import { IUser } from '../models/User.js';

export class AdminController {
  /**
   * GET /api/v1/admin/stats
   */
  static async getStats(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const stats = await AdminService.getPlatformStats();
      res.status(200).json({
        success: true,
        data: { stats },
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * GET /api/v1/admin/verifications
   */
  static async getPendingVerifications(
    _req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const verifications = await AdminService.getPendingVerifications();
      res.status(200).json({
        success: true,
        data: { verifications },
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * POST /api/v1/admin/verifications/:teacherId/review
   */
  static async reviewVerification(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const admin = req.user as IUser;
      const teacherId = req.params.teacherId as string;
      const result = await AdminService.reviewVerification(
        admin._id.toString(),
        teacherId,
        req.body
      );

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * GET /api/v1/admin/tuitions
   */
  static async getTuitionAudits(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const page = req.query.page ? parseInt(req.query.page as string, 10) : 1;
      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 20;
      const status = req.query.status as string | undefined;
      const search = req.query.search as string | undefined;

      const result = await AdminService.getTuitionAudits(page, limit, { status, search });
      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * GET /api/v1/admin/users
   */
  static async getUsers(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { search, role, status, page, limit } = req.query;
      const result = await AdminService.getUsers({
        search: search as string | undefined,
        role: role as string | undefined,
        status: status as string | undefined,
        page: page ? parseInt(page as string, 10) : 1,
        limit: limit ? parseInt(limit as string, 10) : 25,
      });
      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * PATCH /api/v1/admin/users/:userId/status
   */
  static async updateUserStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const admin = req.user as IUser;
      const userId = req.params.userId as string;
      const result = await AdminService.updateUserStatus(
        admin._id.toString(),
        userId,
        req.body
      );
      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * PATCH /api/v1/admin/tuitions/:tuitionId/status
   */
  static async updateTuitionStatus(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const admin = req.user as IUser;
      const tuitionId = req.params.tuitionId as string;
      const result = await AdminService.updateTuitionStatus(
        admin._id.toString(),
        tuitionId,
        req.body
      );
      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * GET /api/v1/admin/config
   */
  static async getSystemConfig(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const config = await AdminService.getSystemConfig();
      res.status(200).json({
        success: true,
        data: { config },
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * PATCH /api/v1/admin/config
   */
  static async updateSystemConfig(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const admin = req.user as IUser;
      const config = await AdminService.updateSystemConfig(admin._id.toString(), req.body);

      res.status(200).json({
        success: true,
        data: { config },
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * GET /api/v1/admin/audit-logs
   */
  static async getAuditLogs(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 30;
      const logs = await AdminService.getRecentAuditLogs(limit);

      res.status(200).json({
        success: true,
        data: { logs },
      });
    } catch (err) {
      next(err);
    }
  }
}
