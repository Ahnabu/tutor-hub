import mongoose from 'mongoose';
import { CalendarEvent, ICalendarEvent } from '../models/CalendarEvent.js';
import { Tuition, ITuition } from '../models/Tuition.js';
import { SessionLog } from '../models/SessionLog.js';
import { Notification } from '../models/Notification.js';
import { EmailOutbox } from '../models/EmailOutbox.js';
import { User } from '../models/User.js';
import {
  CalendarEventColor,
  CalendarEventStatus,
  CalendarEventType,
  EmailOutboxStatus,
  NotificationType,
  TuitionStatus,
  WeekDay,
} from '../enums/index.js';
import { NotFoundError, BadRequestError } from '../utils/errors.js';

const DHAKA_OFFSET_MS = 6 * 60 * 60 * 1000;

const JS_DAY_TO_WEEKDAY: WeekDay[] = [
  WeekDay.SUN,
  WeekDay.MON,
  WeekDay.TUE,
  WeekDay.WED,
  WeekDay.THU,
  WeekDay.FRI,
  WeekDay.SAT,
];

const DEFAULT_COLOR_BY_TYPE: Record<CalendarEventType, CalendarEventColor> = {
  [CalendarEventType.TUITION_CLASS]: CalendarEventColor.EMERALD,
  [CalendarEventType.MEETING]: CalendarEventColor.INDIGO,
  [CalendarEventType.TASK]: CalendarEventColor.AMBER,
  [CalendarEventType.REMINDER]: CalendarEventColor.ROSE,
};

export interface CalendarFeedItem {
  id: string;
  isVirtual: boolean;
  tuitionId: string | null;
  tuitionTitle?: string;
  type: CalendarEventType;
  title: string;
  localDate: string;
  startTime: string;
  endTime: string;
  durationMinutes: number;
  isFlexibleTime: boolean;
  originalLocalDate?: string;
  originalStartTime?: string;
  status: CalendarEventStatus;
  color: CalendarEventColor;
  teacherNotes?: string;
  guardianNote?: string;
  visibleToGuardian: boolean;
  occurrenceDate?: string | null;
  reminderMinutesBefore: number | null;
  reminderChannels: {
    inApp: boolean;
    email: boolean;
  };
}

export interface GuardianScheduleItem {
  id: string;
  isVirtual: boolean;
  tuitionId: string;
  tuitionTitle: string;
  teacherName: string;
  students: Array<{ name: string; classGrade: string }>;
  localDate: string;
  startTime: string;
  endTime: string;
  durationMinutes: number;
  isFlexibleTime: boolean;
  originalLocalDate?: string;
  originalStartTime?: string;
  status: CalendarEventStatus;
  guardianNote?: string;
}

// --- Date / Time Helpers (Asia/Dhaka UTC+6) ---

export function getDhakaNowParts(now: Date = new Date()): {
  localDate: string;
  timeHHmm: string;
  epochMs: number;
} {
  const shifted = new Date(now.getTime() + DHAKA_OFFSET_MS);
  const y = shifted.getUTCFullYear();
  const m = String(shifted.getUTCMonth() + 1).padStart(2, '0');
  const d = String(shifted.getUTCDate()).padStart(2, '0');
  const hh = String(shifted.getUTCHours()).padStart(2, '0');
  const mm = String(shifted.getUTCMinutes()).padStart(2, '0');
  return {
    localDate: `${y}-${m}-${d}`,
    timeHHmm: `${hh}:${mm}`,
    epochMs: now.getTime(),
  };
}

export function dhakaDateTimeToUtcMs(localDate: string, timeHHmm: string): number {
  const [y, m, d] = localDate.split('-').map(Number);
  const [hh, mm] = timeHHmm.split(':').map(Number);
  return Date.UTC(y, m - 1, d, hh, mm, 0, 0) - DHAKA_OFFSET_MS;
}

export function getWeekDayFromLocalDate(localDate: string): WeekDay {
  const [y, m, d] = localDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return JS_DAY_TO_WEEKDAY[dt.getUTCDay()];
}

export function enumerateLocalDates(from: string, to: string): string[] {
  const [fy, fm, fd] = from.split('-').map(Number);
  const [ty, tm, td] = to.split('-').map(Number);
  const start = Date.UTC(fy, fm - 1, fd);
  const end = Date.UTC(ty, tm - 1, td);
  if (end < start) return [];

  const dates: string[] = [];
  const maxDays = 120; // safety guard
  let cursor = start;
  let count = 0;
  while (cursor <= end && count < maxDays) {
    const dt = new Date(cursor);
    const y = dt.getUTCFullYear();
    const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
    const d = String(dt.getUTCDate()).padStart(2, '0');
    dates.push(`${y}-${m}-${d}`);
    cursor += 24 * 60 * 60 * 1000;
    count += 1;
  }
  return dates;
}

export function addMinutesToHHmm(timeHHmm: string, minutes: number): string {
  const [hh, mm] = timeHHmm.split(':').map(Number);
  const total = Math.min(23 * 60 + 59, Math.max(0, hh * 60 + mm + minutes));
  const outH = String(Math.floor(total / 60)).padStart(2, '0');
  const outM = String(total % 60).padStart(2, '0');
  return `${outH}:${outM}`;
}

export function diffMinutesHHmm(startTime: string, endTime: string): number {
  const [sh, sm] = startTime.split(':').map(Number);
  const [eh, em] = endTime.split(':').map(Number);
  const diff = eh * 60 + em - (sh * 60 + sm);
  return diff > 0 ? diff : 0;
}

function normalizePreferredTime(preferredTime?: string): string {
  if (preferredTime && /^([01]\d|2[0-3]):[0-5]\d$/.test(preferredTime.trim())) {
    return preferredTime.trim();
  }
  return '16:00';
}

function mapDocToFeedItem(
  doc: ICalendarEvent,
  tuitionTitleMap: Map<string, string>
): CalendarFeedItem {
  const tId = doc.tuitionId ? doc.tuitionId.toString() : null;
  return {
    id: doc._id.toString(),
    isVirtual: false,
    tuitionId: tId,
    tuitionTitle: tId ? tuitionTitleMap.get(tId) : undefined,
    type: doc.type,
    title: doc.title,
    localDate: doc.localDate,
    startTime: doc.startTime,
    endTime: doc.endTime,
    durationMinutes: diffMinutesHHmm(doc.startTime, doc.endTime),
    isFlexibleTime: doc.isFlexibleTime,
    originalLocalDate: doc.originalLocalDate,
    originalStartTime: doc.originalStartTime,
    status: doc.status,
    color: doc.color,
    teacherNotes: doc.teacherNotes,
    guardianNote: doc.guardianNote,
    visibleToGuardian: doc.visibleToGuardian,
    occurrenceDate: doc.occurrenceDate ?? null,
    reminderMinutesBefore: doc.reminderMinutesBefore,
    reminderChannels: doc.reminderChannels ?? { inApp: true, email: true },
  };
}

export class CalendarService {
  static async getTeacherCalendarFeed(
    teacherId: string,
    from: string,
    to: string,
    filters?: {
      tuitionId?: string;
      type?: CalendarEventType;
      status?: CalendarEventStatus;
    }
  ): Promise<CalendarFeedItem[]> {
    const teacherObjId = new mongoose.Types.ObjectId(teacherId);

    const [events, tuitions, sessionLogs] = await Promise.all([
      CalendarEvent.find({
        teacherId: teacherObjId,
        deletedAt: null,
        $or: [
          { localDate: { $gte: from, $lte: to } },
          { occurrenceDate: { $gte: from, $lte: to } },
        ],
      }).lean(),
      Tuition.find({
        teacherId: teacherObjId,
        deletedAt: null,
        status: { $ne: TuitionStatus.ARCHIVED },
      })
        .select('title status scheduleConfig')
        .lean(),
      SessionLog.find({
        teacherId: teacherObjId,
        deletedAt: null,
        sessionLocalDate: { $gte: from, $lte: to },
      })
        .select('tuitionId sessionLocalDate sessionType')
        .lean(),
    ]);

    const tuitionTitleMap = new Map<string, string>();
    for (const t of tuitions) {
      tuitionTitleMap.set(t._id.toString(), t.title);
    }

    // Track overridden recurring slots (tuitionId_occurrenceDate)
    const overriddenKeys = new Set<string>();
    const items: CalendarFeedItem[] = [];

    for (const ev of events) {
      const tId = ev.tuitionId ? ev.tuitionId.toString() : null;
      if (tId && ev.occurrenceDate) {
        overriddenKeys.add(`${tId}_${ev.occurrenceDate}`);
      }
      if (ev.localDate >= from && ev.localDate <= to) {
        items.push(mapDocToFeedItem(ev as unknown as ICalendarEvent, tuitionTitleMap));
      }
    }

    // Track logged sessions so virtual slots show COMPLETED/CANCELLED status
    const sessionStatusMap = new Map<string, CalendarEventStatus>();
    for (const s of sessionLogs) {
      const key = `${s.tuitionId.toString()}_${s.sessionLocalDate}`;
      sessionStatusMap.set(
        key,
        s.sessionType === 'CANCELLED'
          ? CalendarEventStatus.CANCELLED
          : CalendarEventStatus.COMPLETED
      );
    }

    // Generate virtual recurring slots for ACTIVE tuitions
    const dates = enumerateLocalDates(from, to);
    for (const tuition of tuitions) {
      if (tuition.status !== TuitionStatus.ACTIVE) continue;
      const tId = tuition._id.toString();
      const weeklyDays = tuition.scheduleConfig?.weeklyDays ?? [];
      if (weeklyDays.length === 0) continue;

      const startTime = normalizePreferredTime(tuition.scheduleConfig?.preferredTime);
      const duration = tuition.scheduleConfig?.durationMinutes || 90;
      const endTime = addMinutesToHHmm(startTime, duration);

      for (const dateStr of dates) {
        const dayCode = getWeekDayFromLocalDate(dateStr);
        if (!weeklyDays.includes(dayCode)) continue;

        const key = `${tId}_${dateStr}`;
        if (overriddenKeys.has(key)) continue;

        items.push({
          id: `virtual_${tId}_${dateStr}`,
          isVirtual: true,
          tuitionId: tId,
          tuitionTitle: tuition.title,
          type: CalendarEventType.TUITION_CLASS,
          title: tuition.title,
          localDate: dateStr,
          startTime,
          endTime,
          durationMinutes: diffMinutesHHmm(startTime, endTime),
          isFlexibleTime: false,
          status: sessionStatusMap.get(key) ?? CalendarEventStatus.SCHEDULED,
          color: CalendarEventColor.EMERALD,
          visibleToGuardian: true,
          occurrenceDate: dateStr,
          reminderMinutesBefore: 10,
          reminderChannels: { inApp: true, email: true },
        });
      }
    }

    // Apply optional filters
    const filtered = items.filter((item) => {
      if (filters?.tuitionId && item.tuitionId !== filters.tuitionId) return false;
      if (filters?.type && item.type !== filters.type) return false;
      if (filters?.status && item.status !== filters.status) return false;
      return true;
    });

    filtered.sort((a, b) => {
      if (a.localDate !== b.localDate) return a.localDate.localeCompare(b.localDate);
      return a.startTime.localeCompare(b.startTime);
    });

    return filtered;
  }

  static async createEvent(
    teacherId: string,
    payload: {
      tuitionId?: string | null;
      type: CalendarEventType;
      title: string;
      localDate: string;
      startTime: string;
      endTime: string;
      isFlexibleTime?: boolean;
      color?: CalendarEventColor;
      teacherNotes?: string;
      guardianNote?: string;
      visibleToGuardian?: boolean;
      reminderMinutesBefore?: number | null;
      reminderChannels?: { inApp: boolean; email: boolean };
    }
  ): Promise<ICalendarEvent> {
    if (diffMinutesHHmm(payload.startTime, payload.endTime) <= 0) {
      throw new BadRequestError('End time must be after start time');
    }

    let validTuitionId: mongoose.Types.ObjectId | null = null;
    if (payload.tuitionId) {
      const tuition = await Tuition.findOne({
        _id: payload.tuitionId,
        teacherId,
        deletedAt: null,
      }).select('_id');
      if (!tuition) {
        throw new NotFoundError('Tuition not found');
      }
      validTuitionId = tuition._id;
    }

    const defaultVisible =
      payload.type === CalendarEventType.TUITION_CLASS && validTuitionId !== null;

    const event = await CalendarEvent.create({
      teacherId,
      tuitionId: validTuitionId,
      type: payload.type,
      title: payload.title,
      localDate: payload.localDate,
      startTime: payload.startTime,
      endTime: payload.endTime,
      isFlexibleTime: payload.isFlexibleTime ?? false,
      status: CalendarEventStatus.SCHEDULED,
      color: payload.color ?? DEFAULT_COLOR_BY_TYPE[payload.type],
      teacherNotes: payload.teacherNotes,
      guardianNote: payload.guardianNote,
      visibleToGuardian: payload.visibleToGuardian ?? defaultVisible,
      reminderMinutesBefore:
        payload.reminderMinutesBefore === undefined ? 10 : payload.reminderMinutesBefore,
      reminderChannels: payload.reminderChannels ?? { inApp: true, email: true },
    });

    return event;
  }

  static async updateEvent(
    teacherId: string,
    eventId: string,
    payload: Partial<{
      tuitionId: string | null;
      type: CalendarEventType;
      title: string;
      localDate: string;
      startTime: string;
      endTime: string;
      isFlexibleTime: boolean;
      status: CalendarEventStatus;
      color: CalendarEventColor;
      teacherNotes: string;
      guardianNote: string;
      visibleToGuardian: boolean;
      reminderMinutesBefore: number | null;
      reminderChannels: { inApp: boolean; email: boolean };
    }>
  ): Promise<ICalendarEvent> {
    const event = await CalendarEvent.findOne({
      _id: eventId,
      teacherId,
      deletedAt: null,
    });

    if (!event) {
      throw new NotFoundError('Calendar event not found');
    }

    const nextStart = payload.startTime ?? event.startTime;
    const nextEnd = payload.endTime ?? event.endTime;
    if (diffMinutesHHmm(nextStart, nextEnd) <= 0) {
      throw new BadRequestError('End time must be after start time');
    }

    const timeChanged =
      (payload.localDate && payload.localDate !== event.localDate) ||
      (payload.startTime && payload.startTime !== event.startTime);

    if (timeChanged) {
      if (!event.originalLocalDate) {
        event.originalLocalDate = event.localDate;
      }
      if (!event.originalStartTime) {
        event.originalStartTime = event.startTime;
      }
      if (!payload.status) {
        event.status = CalendarEventStatus.RESCHEDULED;
      }
      // Reset reminder so teacher gets notified for the updated time
      event.reminderSentAt = null;
    }

    if (payload.tuitionId !== undefined) {
      if (payload.tuitionId === null) {
        event.tuitionId = null;
      } else {
        const tuition = await Tuition.findOne({
          _id: payload.tuitionId,
          teacherId,
          deletedAt: null,
        }).select('_id');
        if (!tuition) {
          throw new NotFoundError('Tuition not found');
        }
        event.tuitionId = tuition._id;
      }
    }

    if (payload.type !== undefined) event.type = payload.type;
    if (payload.title !== undefined) event.title = payload.title;
    if (payload.localDate !== undefined) event.localDate = payload.localDate;
    if (payload.startTime !== undefined) event.startTime = payload.startTime;
    if (payload.endTime !== undefined) event.endTime = payload.endTime;
    if (payload.isFlexibleTime !== undefined) event.isFlexibleTime = payload.isFlexibleTime;
    if (payload.status !== undefined) event.status = payload.status;
    if (payload.color !== undefined) event.color = payload.color;
    if (payload.teacherNotes !== undefined) event.teacherNotes = payload.teacherNotes;
    if (payload.guardianNote !== undefined) event.guardianNote = payload.guardianNote;
    if (payload.visibleToGuardian !== undefined)
      event.visibleToGuardian = payload.visibleToGuardian;
    if (payload.reminderMinutesBefore !== undefined) {
      event.reminderMinutesBefore = payload.reminderMinutesBefore;
      event.reminderSentAt = null;
    }
    if (payload.reminderChannels !== undefined) {
      event.reminderChannels = payload.reminderChannels;
    }

    await event.save();
    return event;
  }

  static async overrideTuitionSlot(
    teacherId: string,
    payload: {
      tuitionId: string;
      occurrenceDate: string;
      localDate: string;
      startTime: string;
      endTime: string;
      status?: CalendarEventStatus;
      isFlexibleTime?: boolean;
      teacherNotes?: string;
      guardianNote?: string;
      visibleToGuardian?: boolean;
      reminderMinutesBefore?: number | null;
      reminderChannels?: { inApp: boolean; email: boolean };
    }
  ): Promise<ICalendarEvent> {
    if (diffMinutesHHmm(payload.startTime, payload.endTime) <= 0) {
      throw new BadRequestError('End time must be after start time');
    }

    const tuition = await Tuition.findOne({
      _id: payload.tuitionId,
      teacherId,
      deletedAt: null,
    });
    if (!tuition) {
      throw new NotFoundError('Tuition not found');
    }

    const originalStart = normalizePreferredTime(tuition.scheduleConfig?.preferredTime);

    const existing = await CalendarEvent.findOne({
      teacherId,
      tuitionId: tuition._id,
      occurrenceDate: payload.occurrenceDate,
      deletedAt: null,
    });

    if (existing) {
      existing.localDate = payload.localDate;
      existing.startTime = payload.startTime;
      existing.endTime = payload.endTime;
      existing.status = payload.status ?? CalendarEventStatus.RESCHEDULED;
      existing.isFlexibleTime = payload.isFlexibleTime ?? existing.isFlexibleTime;
      if (payload.teacherNotes !== undefined) existing.teacherNotes = payload.teacherNotes;
      if (payload.guardianNote !== undefined) existing.guardianNote = payload.guardianNote;
      if (payload.visibleToGuardian !== undefined)
        existing.visibleToGuardian = payload.visibleToGuardian;
      if (payload.reminderMinutesBefore !== undefined)
        existing.reminderMinutesBefore = payload.reminderMinutesBefore;
      if (payload.reminderChannels !== undefined)
        existing.reminderChannels = payload.reminderChannels;
      existing.reminderSentAt = null;
      await existing.save();
      return existing;
    }

    return CalendarEvent.create({
      teacherId,
      tuitionId: tuition._id,
      type: CalendarEventType.TUITION_CLASS,
      title: tuition.title,
      localDate: payload.localDate,
      startTime: payload.startTime,
      endTime: payload.endTime,
      isFlexibleTime: payload.isFlexibleTime ?? false,
      originalLocalDate: payload.occurrenceDate,
      originalStartTime: originalStart,
      status: payload.status ?? CalendarEventStatus.RESCHEDULED,
      color: CalendarEventColor.EMERALD,
      teacherNotes: payload.teacherNotes,
      guardianNote: payload.guardianNote,
      visibleToGuardian: payload.visibleToGuardian ?? true,
      occurrenceDate: payload.occurrenceDate,
      reminderMinutesBefore:
        payload.reminderMinutesBefore === undefined ? 10 : payload.reminderMinutesBefore,
      reminderChannels: payload.reminderChannels ?? { inApp: true, email: true },
    });
  }

  static async deleteEvent(teacherId: string, eventId: string): Promise<void> {
    const event = await CalendarEvent.findOne({
      _id: eventId,
      teacherId,
      deletedAt: null,
    });
    if (!event) {
      throw new NotFoundError('Calendar event not found');
    }
    event.deletedAt = new Date();
    await event.save();
  }

  static async generateCalendarReport(
    teacherId: string,
    query: {
      period: 'daily' | 'weekly' | 'monthly' | 'custom';
      date?: string;
      from?: string;
      to?: string;
      tuitionId?: string;
    }
  ) {
    const anchorDate = query.date || getDhakaNowParts().localDate;
    let from = query.from || anchorDate;
    let to = query.to || anchorDate;

    if (query.period === 'daily') {
      from = anchorDate;
      to = anchorDate;
    } else if (query.period === 'weekly') {
      // Bangladesh week starts Saturday (day 6)
      const [y, m, d] = anchorDate.split('-').map(Number);
      const dt = new Date(Date.UTC(y, m - 1, d));
      const jsDay = dt.getUTCDay(); // 0=Sun .. 6=Sat
      const daysSinceSat = (jsDay + 1) % 7;
      const satMs = dt.getTime() - daysSinceSat * 86400000;
      const friMs = satMs + 6 * 86400000;
      const fmt = (ms: number) => new Date(ms).toISOString().slice(0, 10);
      from = fmt(satMs);
      to = fmt(friMs);
    } else if (query.period === 'monthly') {
      const [y, m] = anchorDate.split('-').map(Number);
      const lastDay = new Date(Date.UTC(y, m, 0)).getUTCDate();
      const mm = String(m).padStart(2, '0');
      from = `${y}-${mm}-01`;
      to = `${y}-${mm}-${String(lastDay).padStart(2, '0')}`;
    } else if (query.period === 'custom') {
      if (!query.from || !query.to) {
        throw new BadRequestError('from and to are required for custom period');
      }
      from = query.from;
      to = query.to;
    }

    const items = await this.getTeacherCalendarFeed(teacherId, from, to, {
      tuitionId: query.tuitionId,
    });

    const summary = {
      period: query.period,
      from,
      to,
      totalEvents: items.length,
      completedCount: 0,
      scheduledCount: 0,
      rescheduledCount: 0,
      cancelledCount: 0,
      totalPlannedMinutes: 0,
      completedMinutes: 0,
    };

    const byType: Record<
      CalendarEventType,
      { count: number; completedCount: number; minutes: number }
    > = {
      [CalendarEventType.TUITION_CLASS]: { count: 0, completedCount: 0, minutes: 0 },
      [CalendarEventType.MEETING]: { count: 0, completedCount: 0, minutes: 0 },
      [CalendarEventType.TASK]: { count: 0, completedCount: 0, minutes: 0 },
      [CalendarEventType.REMINDER]: { count: 0, completedCount: 0, minutes: 0 },
    };

    const byTuitionMap = new Map<
      string,
      {
        tuitionId: string;
        tuitionTitle: string;
        totalClasses: number;
        completedClasses: number;
        rescheduledClasses: number;
        cancelledClasses: number;
        plannedMinutes: number;
        completedMinutes: number;
      }
    >();

    const dailyMap = new Map<
      string,
      { localDate: string; totalEvents: number; completedCount: number; minutes: number }
    >();

    for (const item of items) {
      if (item.status === CalendarEventStatus.COMPLETED) {
        summary.completedCount += 1;
        summary.completedMinutes += item.durationMinutes;
      } else if (item.status === CalendarEventStatus.SCHEDULED) {
        summary.scheduledCount += 1;
      } else if (item.status === CalendarEventStatus.RESCHEDULED) {
        summary.rescheduledCount += 1;
      } else if (item.status === CalendarEventStatus.CANCELLED) {
        summary.cancelledCount += 1;
      }

      if (item.status !== CalendarEventStatus.CANCELLED) {
        summary.totalPlannedMinutes += item.durationMinutes;
      }

      const typeBucket = byType[item.type];
      typeBucket.count += 1;
      if (item.status === CalendarEventStatus.COMPLETED) {
        typeBucket.completedCount += 1;
      }
      if (item.status !== CalendarEventStatus.CANCELLED) {
        typeBucket.minutes += item.durationMinutes;
      }

      if (item.tuitionId) {
        let tb = byTuitionMap.get(item.tuitionId);
        if (!tb) {
          tb = {
            tuitionId: item.tuitionId,
            tuitionTitle: item.tuitionTitle || item.title,
            totalClasses: 0,
            completedClasses: 0,
            rescheduledClasses: 0,
            cancelledClasses: 0,
            plannedMinutes: 0,
            completedMinutes: 0,
          };
          byTuitionMap.set(item.tuitionId, tb);
        }
        tb.totalClasses += 1;
        if (item.status === CalendarEventStatus.COMPLETED) {
          tb.completedClasses += 1;
          tb.completedMinutes += item.durationMinutes;
        } else if (item.status === CalendarEventStatus.RESCHEDULED) {
          tb.rescheduledClasses += 1;
        } else if (item.status === CalendarEventStatus.CANCELLED) {
          tb.cancelledClasses += 1;
        }
        if (item.status !== CalendarEventStatus.CANCELLED) {
          tb.plannedMinutes += item.durationMinutes;
        }
      }

      let db = dailyMap.get(item.localDate);
      if (!db) {
        db = { localDate: item.localDate, totalEvents: 0, completedCount: 0, minutes: 0 };
        dailyMap.set(item.localDate, db);
      }
      db.totalEvents += 1;
      if (item.status === CalendarEventStatus.COMPLETED) db.completedCount += 1;
      if (item.status !== CalendarEventStatus.CANCELLED) db.minutes += item.durationMinutes;
    }

    return {
      summary,
      byType,
      byTuition: Array.from(byTuitionMap.values()),
      dailyBreakdown: Array.from(dailyMap.values()).sort((a, b) =>
        a.localDate.localeCompare(b.localDate)
      ),
    };
  }

  static async getGuardianScheduleFeed(
    guardianUserId: string,
    from: string,
    to: string
  ): Promise<GuardianScheduleItem[]> {
    const tuitions = await Tuition.find({
      'guardianAccess.guardianUserId': guardianUserId,
      deletedAt: null,
      status: { $ne: TuitionStatus.ARCHIVED },
    })
      .populate('teacherId', 'name')
      .select('title status students scheduleConfig teacherId')
      .lean();

    if (tuitions.length === 0) return [];

    const tuitionMap = new Map<
      string,
      ITuition & { teacherId: { _id: mongoose.Types.ObjectId; name: string } }
    >();
    const tuitionIds: mongoose.Types.ObjectId[] = [];
    for (const t of tuitions) {
      tuitionIds.push(t._id);
      tuitionMap.set(t._id.toString(), t as any);
    }

    const events = await CalendarEvent.find({
      tuitionId: { $in: tuitionIds },
      visibleToGuardian: true,
      deletedAt: null,
      $or: [
        { localDate: { $gte: from, $lte: to } },
        { occurrenceDate: { $gte: from, $lte: to } },
      ],
    }).lean();

    const overriddenKeys = new Set<string>();
    const items: GuardianScheduleItem[] = [];

    for (const ev of events) {
      if (!ev.tuitionId) continue;
      const tId = ev.tuitionId.toString();
      const tuition = tuitionMap.get(tId);
      if (!tuition) continue;

      if (ev.occurrenceDate) {
        overriddenKeys.add(`${tId}_${ev.occurrenceDate}`);
      }

      if (ev.localDate >= from && ev.localDate <= to) {
        // Strictly omit teacherNotes!
        items.push({
          id: ev._id.toString(),
          isVirtual: false,
          tuitionId: tId,
          tuitionTitle: tuition.title,
          teacherName: (tuition.teacherId as any)?.name || 'Teacher',
          students: (tuition.students || []).map((s) => ({
            name: s.name,
            classGrade: s.classGrade,
          })),
          localDate: ev.localDate,
          startTime: ev.startTime,
          endTime: ev.endTime,
          durationMinutes: diffMinutesHHmm(ev.startTime, ev.endTime),
          isFlexibleTime: ev.isFlexibleTime,
          originalLocalDate: ev.originalLocalDate,
          originalStartTime: ev.originalStartTime,
          status: ev.status,
          guardianNote: ev.guardianNote,
        });
      }
    }

    const dates = enumerateLocalDates(from, to);
    for (const tuition of tuitions) {
      if (tuition.status !== TuitionStatus.ACTIVE) continue;
      const tId = tuition._id.toString();
      const weeklyDays = tuition.scheduleConfig?.weeklyDays ?? [];
      if (weeklyDays.length === 0) continue;

      const startTime = normalizePreferredTime(tuition.scheduleConfig?.preferredTime);
      const duration = tuition.scheduleConfig?.durationMinutes || 90;
      const endTime = addMinutesToHHmm(startTime, duration);

      for (const dateStr of dates) {
        const dayCode = getWeekDayFromLocalDate(dateStr);
        if (!weeklyDays.includes(dayCode)) continue;

        const key = `${tId}_${dateStr}`;
        if (overriddenKeys.has(key)) continue;

        items.push({
          id: `virtual_${tId}_${dateStr}`,
          isVirtual: true,
          tuitionId: tId,
          tuitionTitle: tuition.title,
          teacherName: (tuition.teacherId as any)?.name || 'Teacher',
          students: (tuition.students || []).map((s) => ({
            name: s.name,
            classGrade: s.classGrade,
          })),
          localDate: dateStr,
          startTime,
          endTime,
          durationMinutes: diffMinutesHHmm(startTime, endTime),
          isFlexibleTime: false,
          status: CalendarEventStatus.SCHEDULED,
        });
      }
    }

    items.sort((a, b) => {
      if (a.localDate !== b.localDate) return a.localDate.localeCompare(b.localDate);
      return a.startTime.localeCompare(b.startTime);
    });

    return items;
  }

  /**
   * Teacher-only pre-event reminder processor (in-app Notification + EmailOutbox).
   * Fires when current Dhaka time is within [eventStart - reminderMinutesBefore, eventStart + 5m].
   */
  static async processUpcomingTeacherReminders(now: Date = new Date()): Promise<number> {
    if (mongoose.connection.readyState !== 1) return 0;

    const { localDate: todayStr, epochMs: nowMs } = getDhakaNowParts(now);
    const tomorrowParts = getDhakaNowParts(new Date(now.getTime() + 86400000));
    const tomorrowStr = tomorrowParts.localDate;

    const todayWeekDay = getWeekDayFromLocalDate(todayStr);

    // Fetch candidate concrete events and active tuitions for today in parallel
    const [candidateEvents, activeTuitions] = await Promise.all([
      CalendarEvent.find({
        deletedAt: null,
        reminderSentAt: null,
        reminderMinutesBefore: { $gt: 0 },
        status: { $in: [CalendarEventStatus.SCHEDULED, CalendarEventStatus.RESCHEDULED] },
        localDate: { $in: [todayStr, tomorrowStr] },
      }).lean(),
      Tuition.find({
        deletedAt: null,
        status: TuitionStatus.ACTIVE,
        'scheduleConfig.weeklyDays': todayWeekDay,
      })
        .select('teacherId title scheduleConfig')
        .lean(),
    ]);

    const dueEvents = candidateEvents.filter((ev) => {
      const leadMs = (ev.reminderMinutesBefore ?? 10) * 60 * 1000;
      const startMs = dhakaDateTimeToUtcMs(ev.localDate, ev.startTime);
      return nowMs >= startMs - leadMs && nowMs <= startMs + 5 * 60 * 1000;
    });

    const dueVirtualTuitions = activeTuitions
      .map((tuition) => {
        const startTime = normalizePreferredTime(tuition.scheduleConfig?.preferredTime);
        const duration = tuition.scheduleConfig?.durationMinutes || 90;
        const endTime = addMinutesToHHmm(startTime, duration);
        const startMs = dhakaDateTimeToUtcMs(todayStr, startTime);
        const leadMs = 10 * 60 * 1000;
        const isDue = nowMs >= startMs - leadMs && nowMs <= startMs + 5 * 60 * 1000;
        return { tuition, startTime, endTime, isDue };
      })
      .filter((entry) => entry.isDue);

    if (dueEvents.length === 0 && dueVirtualTuitions.length === 0) {
      return 0;
    }

    // Batch-check overrides & existing virtual notifications in 2 queries (no N+1)
    const dueTuitionIds = dueVirtualTuitions.map((t) => t.tuition._id);
    const virtualKeys = dueVirtualTuitions.map(
      (t) => `${t.tuition._id.toString()}_${todayStr}`
    );

    const [overrides, existingVirtualNotifs] =
      dueVirtualTuitions.length > 0
        ? await Promise.all([
            CalendarEvent.find({
              tuitionId: { $in: dueTuitionIds },
              occurrenceDate: todayStr,
              deletedAt: null,
            })
              .select('tuitionId')
              .lean(),
            Notification.find({
              type: NotificationType.EVENT_REMINDER,
              'data.virtualKey': { $in: virtualKeys },
            })
              .select('data.virtualKey')
              .lean(),
          ])
        : [[], []];

    const overriddenTuitionSet = new Set(
      overrides.map((o) => o.tuitionId?.toString()).filter(Boolean)
    );
    const sentVirtualKeySet = new Set(
      existingVirtualNotifs
        .map((n) => (n.data as Record<string, unknown> | undefined)?.virtualKey as string)
        .filter(Boolean)
    );

    const filteredVirtualTuitions = dueVirtualTuitions.filter(({ tuition }) => {
      const tId = tuition._id.toString();
      if (overriddenTuitionSet.has(tId)) return false;
      if (sentVirtualKeySet.has(`${tId}_${todayStr}`)) return false;
      return true;
    });

    // Batch-fetch all needed teachers in 1 query
    const teacherIds = Array.from(
      new Set([
        ...dueEvents.map((e) => e.teacherId.toString()),
        ...filteredVirtualTuitions.map((v) => v.tuition.teacherId.toString()),
      ])
    );
    if (teacherIds.length === 0) return 0;

    const teachers = await User.find({ _id: { $in: teacherIds } })
      .select('name email')
      .lean();
    const teacherMap = new Map(teachers.map((u) => [u._id.toString(), u]));

    let sentCount = 0;

    for (const ev of dueEvents) {
      const claimed = await CalendarEvent.findOneAndUpdate(
        { _id: ev._id, reminderSentAt: null },
        { $set: { reminderSentAt: now } },
        { new: true }
      );
      if (!claimed) continue;

      const teacher = teacherMap.get(ev.teacherId.toString());
      if (!teacher) continue;

      await this.dispatchTeacherReminder({
        teacher,
        teacherId: ev.teacherId.toString(),
        title: ev.title,
        localDate: ev.localDate,
        startTime: ev.startTime,
        endTime: ev.endTime,
        type: ev.type,
        minutesBefore: ev.reminderMinutesBefore ?? 10,
        channels: ev.reminderChannels ?? { inApp: true, email: true },
        eventId: ev._id.toString(),
      });
      sentCount += 1;
    }

    for (const { tuition, startTime, endTime } of filteredVirtualTuitions) {
      const teacher = teacherMap.get(tuition.teacherId.toString());
      if (!teacher) continue;

      await this.dispatchTeacherReminder({
        teacher,
        teacherId: tuition.teacherId.toString(),
        title: tuition.title,
        localDate: todayStr,
        startTime,
        endTime,
        type: CalendarEventType.TUITION_CLASS,
        minutesBefore: 10,
        channels: { inApp: true, email: true },
        virtualKey: `${tuition._id.toString()}_${todayStr}`,
      });
      sentCount += 1;
    }

    return sentCount;
  }

  private static async dispatchTeacherReminder(params: {
    teacher: { name: string; email?: string };
    teacherId: string;
    title: string;
    localDate: string;
    startTime: string;
    endTime: string;
    type: CalendarEventType;
    minutesBefore: number;
    channels: { inApp: boolean; email: boolean };
    eventId?: string;
    virtualKey?: string;
  }): Promise<void> {
    const { teacher } = params;

    const notifTitle = `Upcoming: ${params.title}`;
    const notifBody = `Starts at ${params.startTime} (${params.localDate}) — in ~${params.minutesBefore} min.`;

    if (params.channels.inApp) {
      await Notification.create({
        userId: params.teacherId,
        type: NotificationType.EVENT_REMINDER,
        title: notifTitle,
        body: notifBody,
        link: '/teacher?tab=calendar',
        data: {
          eventId: params.eventId,
          virtualKey: params.virtualKey,
          localDate: params.localDate,
          startTime: params.startTime,
          eventType: params.type,
        },
      });
    }

    if (params.channels.email && teacher.email) {
      await EmailOutbox.create({
        to: teacher.email,
        subject: `[TutorHub Reminder] ${params.title} at ${params.startTime}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 12px;">
            <h2 style="color: #0f172a; margin-top: 0;">Upcoming Schedule Reminder</h2>
            <p style="color: #334155;">Hi ${teacher.name},</p>
            <p style="color: #334155;">Your scheduled <strong>${params.title}</strong> starts in about <strong>${params.minutesBefore} minutes</strong>.</p>
            <div style="background: #f8fafc; padding: 12px 16px; border-radius: 8px; margin: 16px 0;">
              <p style="margin: 4px 0;"><strong>Date:</strong> ${params.localDate}</p>
              <p style="margin: 4px 0;"><strong>Time:</strong> ${params.startTime} – ${params.endTime}</p>
            </div>
            <p style="color: #64748b; font-size: 12px;">This reminder was sent only to your teacher account.</p>
          </div>
        `,
        text: `Hi ${teacher.name}, your scheduled "${params.title}" starts at ${params.startTime} (${params.localDate}).`,
        status: EmailOutboxStatus.PENDING,
        attempts: 0,
        nextRetryAt: new Date(),
      });
    }
  }
}

export class TeacherReminderWorker {
  private static timer: NodeJS.Timeout | null = null;
  private static isProcessing = false;

  static start(intervalMs = 30000): void {
    if (this.timer) return;
    this.timer = setInterval(() => {
      if (this.isProcessing) return;
      this.isProcessing = true;
      CalendarService.processUpcomingTeacherReminders()
        .catch((err) => console.error('TeacherReminderWorker error:', err))
        .finally(() => {
          this.isProcessing = false;
        });
    }, intervalMs);
    console.log(`⏰ TeacherReminderWorker started (polling every ${intervalMs / 1000}s)`);
  }

  static stop(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }
}
