import { apiRequest } from './api';
import type { CalendarEventItem, IUser, TeacherReminder } from '@/types';

export const calendarApi = {
  getFeed(from: string, to: string) {
    return apiRequest<{
      status: string;
      data: { events: CalendarEventItem[] };
    }>(`/calendar?from=${from}&to=${to}`);
  },

  createEvent(payload: {
    title: string;
    type: 'TASK' | 'MEETING' | 'REMINDER';
    localDate: string;
    startTime: string;
    endTime: string;
    teacherNotes?: string;
  }) {
    return apiRequest<{ status: string; data: { event: CalendarEventItem } }>(
      '/calendar',
      {
        method: 'POST',
        body: payload,
      }
    );
  },

  deleteEvent(id: string) {
    return apiRequest<{ status: string; message: string }>(`/calendar/${id}`, {
      method: 'DELETE',
    });
  },

  getReminders() {
    return apiRequest<{
      status: string;
      data: { reminders: TeacherReminder[]; unreadCount: number };
    }>('/calendar/reminders');
  },

  markRemindersRead() {
    return apiRequest<{ status: string }>('/calendar/reminders/read', {
      method: 'POST',
    });
  },
};

export const teacherProfileApi = {
  updateProfile(payload: {
    isPublic?: boolean;
    institution?: string;
    department?: string;
    batchOrYear?: string;
    experienceYears?: number;
    bio?: string;
    subjectsOffered?: string[];
    preferredAreas?: string[];
    expectedRateRange?: string;
  }) {
    return apiRequest<{ success: boolean; data: { user: IUser } }>(
      '/teachers/profile',
      {
        method: 'PATCH',
        body: payload,
      }
    );
  },
};
