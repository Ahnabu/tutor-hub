import { Request, Response, NextFunction } from 'express';
import { CalendarService } from '../services/calendar.service.js';
import { Notification } from '../models/Notification.js';
import { NotificationType } from '../enums/index.js';

export class CalendarController {
  static async getFeed(req: Request, res: Response, next: NextFunction) {
    try {
      const teacherId = req.user!._id.toString();
      const { from, to, tuitionId, type, status } = req.query as Record<string, any>;
      const items = await CalendarService.getTeacherCalendarFeed(teacherId, from, to, {
        tuitionId,
        type,
        status,
      });
      res.status(200).json({ status: 'success', data: { events: items } });
    } catch (err) {
      next(err);
    }
  }

  static async createEvent(req: Request, res: Response, next: NextFunction) {
    try {
      const teacherId = req.user!._id.toString();
      const event = await CalendarService.createEvent(teacherId, req.body);
      res.status(201).json({ status: 'success', data: { event } });
    } catch (err) {
      next(err);
    }
  }

  static async updateEvent(req: Request, res: Response, next: NextFunction) {
    try {
      const teacherId = req.user!._id.toString();
      const id = String(req.params.id);
      const event = await CalendarService.updateEvent(teacherId, id, req.body);
      res.status(200).json({ status: 'success', data: { event } });
    } catch (err) {
      next(err);
    }
  }

  static async overrideTuitionSlot(req: Request, res: Response, next: NextFunction) {
    try {
      const teacherId = req.user!._id.toString();
      const event = await CalendarService.overrideTuitionSlot(teacherId, req.body);
      res.status(200).json({ status: 'success', data: { event } });
    } catch (err) {
      next(err);
    }
  }

  static async deleteEvent(req: Request, res: Response, next: NextFunction) {
    try {
      const teacherId = req.user!._id.toString();
      const id = String(req.params.id);
      await CalendarService.deleteEvent(teacherId, id);
      res.status(200).json({ status: 'success', message: 'Calendar event deleted' });
    } catch (err) {
      next(err);
    }
  }

  static async getReport(req: Request, res: Response, next: NextFunction) {
    try {
      const teacherId = req.user!._id.toString();
      const { period, date, from, to, tuitionId } = req.query as Record<string, any>;
      const report = await CalendarService.generateCalendarReport(teacherId, {
        period: period || 'weekly',
        date,
        from,
        to,
        tuitionId,
      });
      res.status(200).json({ status: 'success', data: report });
    } catch (err) {
      next(err);
    }
  }

  static async getTeacherReminders(req: Request, res: Response, next: NextFunction) {
    try {
      const teacherId = req.user!._id;
      const notifications = await Notification.find({
        userId: teacherId,
        type: NotificationType.EVENT_REMINDER,
      })
        .sort({ createdAt: -1 })
        .limit(20)
        .lean();

      const unreadCount = notifications.filter((n) => !n.readAt).length;
      res.status(200).json({
        status: 'success',
        data: { reminders: notifications, unreadCount },
      });
    } catch (err) {
      next(err);
    }
  }

  static async markRemindersRead(req: Request, res: Response, next: NextFunction) {
    try {
      const teacherId = req.user!._id;
      await Notification.updateMany(
        {
          userId: teacherId,
          type: NotificationType.EVENT_REMINDER,
          readAt: null,
        },
        { $set: { readAt: new Date() } }
      );
      res.status(200).json({ status: 'success', message: 'Reminders marked as read' });
    } catch (err) {
      next(err);
    }
  }

  static async getGuardianCalendar(req: Request, res: Response, next: NextFunction) {
    try {
      const guardianUserId = req.user!._id.toString();
      const { from, to } = req.query as Record<string, string>;
      const events = await CalendarService.getGuardianScheduleFeed(
        guardianUserId,
        from,
        to
      );
      res.status(200).json({ status: 'success', data: { events } });
    } catch (err) {
      next(err);
    }
  }
}
