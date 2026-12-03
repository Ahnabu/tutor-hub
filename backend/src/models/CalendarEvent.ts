import mongoose, { Schema, Document } from 'mongoose';
import {
  CalendarEventType,
  CalendarEventStatus,
  CalendarEventColor,
} from '../enums/index.js';

export interface IReminderChannels {
  inApp: boolean;
  email: boolean;
}

export interface ICalendarEvent extends Document {
  teacherId: mongoose.Types.ObjectId;
  tuitionId?: mongoose.Types.ObjectId | null;
  type: CalendarEventType;
  title: string;
  localDate: string; // YYYY-MM-DD (Asia/Dhaka)
  startTime: string; // HH:mm (24h)
  endTime: string; // HH:mm (24h)
  isFlexibleTime: boolean;
  originalLocalDate?: string;
  originalStartTime?: string;
  status: CalendarEventStatus;
  color: CalendarEventColor;
  teacherNotes?: string;
  guardianNote?: string;
  visibleToGuardian: boolean;
  occurrenceDate?: string | null; // YYYY-MM-DD of overridden recurring slot
  reminderMinutesBefore: number | null;
  reminderChannels: IReminderChannels;
  reminderSentAt?: Date | null;
  deletedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const ReminderChannelsSchema = new Schema<IReminderChannels>(
  {
    inApp: { type: Boolean, default: true },
    email: { type: Boolean, default: true },
  },
  { _id: false }
);

const CalendarEventSchema = new Schema<ICalendarEvent>(
  {
    teacherId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    tuitionId: {
      type: Schema.Types.ObjectId,
      ref: 'Tuition',
      default: null,
      index: true,
    },
    type: {
      type: String,
      enum: Object.values(CalendarEventType),
      default: CalendarEventType.TASK,
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 160,
    },
    localDate: {
      type: String,
      required: true,
      match: /^\d{4}-\d{2}-\d{2}$/,
    },
    startTime: {
      type: String,
      required: true,
      match: /^([01]\d|2[0-3]):[0-5]\d$/,
    },
    endTime: {
      type: String,
      required: true,
      match: /^([01]\d|2[0-3]):[0-5]\d$/,
    },
    isFlexibleTime: {
      type: Boolean,
      default: false,
    },
    originalLocalDate: {
      type: String,
      match: /^\d{4}-\d{2}-\d{2}$/,
    },
    originalStartTime: {
      type: String,
      match: /^([01]\d|2[0-3]):[0-5]\d$/,
    },
    status: {
      type: String,
      enum: Object.values(CalendarEventStatus),
      default: CalendarEventStatus.SCHEDULED,
      required: true,
    },
    color: {
      type: String,
      enum: Object.values(CalendarEventColor),
      default: CalendarEventColor.INDIGO,
      required: true,
    },
    teacherNotes: {
      type: String,
      trim: true,
      maxlength: 2000,
    },
    guardianNote: {
      type: String,
      trim: true,
      maxlength: 500,
    },
    visibleToGuardian: {
      type: Boolean,
      default: false,
    },
    occurrenceDate: {
      type: String,
      default: null,
      match: /^\d{4}-\d{2}-\d{2}$/,
    },
    reminderMinutesBefore: {
      type: Number,
      default: 10,
      min: 0,
      max: 1440,
    },
    reminderChannels: {
      type: ReminderChannelsSchema,
      default: () => ({ inApp: true, email: true }),
    },
    reminderSentAt: {
      type: Date,
      default: null,
    },
    deletedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

CalendarEventSchema.index({ teacherId: 1, localDate: 1, deletedAt: 1 });
CalendarEventSchema.index({ tuitionId: 1, occurrenceDate: 1, deletedAt: 1 });
CalendarEventSchema.index({
  deletedAt: 1,
  status: 1,
  reminderSentAt: 1,
  localDate: 1,
});

export const CalendarEvent = mongoose.model<ICalendarEvent>(
  'CalendarEvent',
  CalendarEventSchema
);
