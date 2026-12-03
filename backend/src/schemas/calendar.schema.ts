import { z } from 'zod';
import {
  CalendarEventType,
  CalendarEventStatus,
  CalendarEventColor,
} from '../enums/index.js';

const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
const timeRegex = /^([01]\d|2[0-3]):[0-5]\d$/;

const reminderChannelsSchema = z
  .object({
    inApp: z.boolean().default(true),
    email: z.boolean().default(true),
  })
  .strict();

export const calendarFeedQuerySchema = z
  .object({
    from: z.string().regex(dateRegex, 'from must be YYYY-MM-DD'),
    to: z.string().regex(dateRegex, 'to must be YYYY-MM-DD'),
    tuitionId: z.string().optional(),
    type: z.nativeEnum(CalendarEventType).optional(),
    status: z.nativeEnum(CalendarEventStatus).optional(),
  })
  .strict();

export const createCalendarEventSchema = z
  .object({
    tuitionId: z.string().nullable().optional(),
    type: z.nativeEnum(CalendarEventType).default(CalendarEventType.TASK),
    title: z.string().trim().min(1, 'Title is required').max(160),
    localDate: z.string().regex(dateRegex, 'localDate must be YYYY-MM-DD'),
    startTime: z.string().regex(timeRegex, 'startTime must be HH:mm'),
    endTime: z.string().regex(timeRegex, 'endTime must be HH:mm'),
    isFlexibleTime: z.boolean().optional().default(false),
    color: z.nativeEnum(CalendarEventColor).optional(),
    teacherNotes: z.string().trim().max(2000).optional(),
    guardianNote: z.string().trim().max(500).optional(),
    visibleToGuardian: z.boolean().optional(),
    reminderMinutesBefore: z.number().int().min(0).max(1440).nullable().optional().default(10),
    reminderChannels: reminderChannelsSchema.optional(),
  })
  .strict();

export const updateCalendarEventSchema = z
  .object({
    tuitionId: z.string().nullable().optional(),
    type: z.nativeEnum(CalendarEventType).optional(),
    title: z.string().trim().min(1).max(160).optional(),
    localDate: z.string().regex(dateRegex).optional(),
    startTime: z.string().regex(timeRegex).optional(),
    endTime: z.string().regex(timeRegex).optional(),
    isFlexibleTime: z.boolean().optional(),
    status: z.nativeEnum(CalendarEventStatus).optional(),
    color: z.nativeEnum(CalendarEventColor).optional(),
    teacherNotes: z.string().trim().max(2000).optional(),
    guardianNote: z.string().trim().max(500).optional(),
    visibleToGuardian: z.boolean().optional(),
    reminderMinutesBefore: z.number().int().min(0).max(1440).nullable().optional(),
    reminderChannels: reminderChannelsSchema.optional(),
  })
  .strict();

export const overrideTuitionSlotSchema = z
  .object({
    tuitionId: z.string().min(1, 'tuitionId is required'),
    occurrenceDate: z.string().regex(dateRegex, 'occurrenceDate must be YYYY-MM-DD'),
    localDate: z.string().regex(dateRegex, 'localDate must be YYYY-MM-DD'),
    startTime: z.string().regex(timeRegex, 'startTime must be HH:mm'),
    endTime: z.string().regex(timeRegex, 'endTime must be HH:mm'),
    status: z
      .nativeEnum(CalendarEventStatus)
      .optional()
      .default(CalendarEventStatus.RESCHEDULED),
    isFlexibleTime: z.boolean().optional().default(false),
    teacherNotes: z.string().trim().max(2000).optional(),
    guardianNote: z.string().trim().max(500).optional(),
    visibleToGuardian: z.boolean().optional().default(true),
    reminderMinutesBefore: z.number().int().min(0).max(1440).nullable().optional().default(10),
    reminderChannels: reminderChannelsSchema.optional(),
  })
  .strict();

export const calendarReportQuerySchema = z
  .object({
    period: z.enum(['daily', 'weekly', 'monthly', 'custom']).default('weekly'),
    date: z.string().regex(dateRegex).optional(),
    from: z.string().regex(dateRegex).optional(),
    to: z.string().regex(dateRegex).optional(),
    tuitionId: z.string().optional(),
  })
  .strict();

export const guardianCalendarQuerySchema = z
  .object({
    from: z.string().regex(dateRegex, 'from must be YYYY-MM-DD'),
    to: z.string().regex(dateRegex, 'to must be YYYY-MM-DD'),
  })
  .strict();
