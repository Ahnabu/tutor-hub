export type CalendarEventType = 'TUITION_CLASS' | 'MEETING' | 'TASK' | 'REMINDER';
export type CalendarEventStatus = 'SCHEDULED' | 'COMPLETED' | 'RESCHEDULED' | 'CANCELLED';
export type CalendarEventColor = 'emerald' | 'indigo' | 'amber' | 'rose' | 'slate';

export interface CalendarFeedItem {
  id: string;
  isVirtual: boolean;
  tuitionId: string | null;
  tuitionTitle?: string;
  type: CalendarEventType;
  title: string;
  localDate: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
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

export interface CalendarReportData {
  summary: {
    period: 'daily' | 'weekly' | 'monthly' | 'custom';
    from: string;
    to: string;
    totalEvents: number;
    completedCount: number;
    scheduledCount: number;
    rescheduledCount: number;
    cancelledCount: number;
    totalPlannedMinutes: number;
    completedMinutes: number;
  };
  byType: Record<
    CalendarEventType,
    { count: number; completedCount: number; minutes: number }
  >;
  byTuition: Array<{
    tuitionId: string;
    tuitionTitle: string;
    totalClasses: number;
    completedClasses: number;
    rescheduledClasses: number;
    cancelledClasses: number;
    plannedMinutes: number;
    completedMinutes: number;
  }>;
  dailyBreakdown: Array<{
    localDate: string;
    totalEvents: number;
    completedCount: number;
    minutes: number;
  }>;
}

export interface TeacherReminderNotification {
  _id: string;
  title: string;
  body: string;
  readAt?: string | null;
  createdAt: string;
}

export const COLOR_STYLES: Record<
  CalendarEventColor,
  { pill: string; dot: string; border: string; badge: string }
> = {
  emerald: {
    pill: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    dot: 'bg-emerald-400',
    border: 'border-l-emerald-400',
    badge: 'bg-emerald-500/20 text-emerald-300',
  },
  indigo: {
    pill: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
    dot: 'bg-indigo-400',
    border: 'border-l-indigo-400',
    badge: 'bg-indigo-500/20 text-indigo-300',
  },
  amber: {
    pill: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    dot: 'bg-amber-400',
    border: 'border-l-amber-400',
    badge: 'bg-amber-500/20 text-amber-300',
  },
  rose: {
    pill: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
    dot: 'bg-rose-400',
    border: 'border-l-rose-400',
    badge: 'bg-rose-500/20 text-rose-300',
  },
  slate: {
    pill: 'bg-slate-500/15 text-slate-300 border-slate-500/30',
    dot: 'bg-slate-400',
    border: 'border-l-slate-400',
    badge: 'bg-slate-500/20 text-slate-300',
  },
};

export const TYPE_LABELS: Record<CalendarEventType, string> = {
  TUITION_CLASS: 'Tuition',
  MEETING: 'Meeting',
  TASK: 'Task',
  REMINDER: 'Reminder',
};

export function getTodayDhakaStr(): string {
  const now = new Date(Date.now() + 6 * 60 * 60 * 1000);
  return now.toISOString().slice(0, 10);
}

export function formatTime12h(hhmm: string): string {
  const [hStr, mStr] = hhmm.split(':');
  const h = Number(hStr);
  const suffix = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${mStr} ${suffix}`;
}

export function formatDateWithDay(dateStr: string, style: 'short' | 'long' = 'short'): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || !m || !d) return dateStr;
  const dt = new Date(Date.UTC(y, m - 1, d));
  return new Intl.DateTimeFormat('en-US', {
    weekday: style,
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(dt);
}

export function getWeekdayCodeFromDateStr(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  const codes = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
  return codes[dt.getUTCDay()] ?? 'SAT';
}

export function addDaysLocal(dateStr: string, days: number): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return dt.toISOString().slice(0, 10);
}

export function getSatWeekRange(anchorDate: string): { from: string; to: string; days: string[] } {
  const [y, m, d] = anchorDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  const daysSinceSat = (dt.getUTCDay() + 1) % 7;
  const satStr = addDaysLocal(anchorDate, -daysSinceSat);
  const days = Array.from({ length: 7 }, (_, i) => addDaysLocal(satStr, i));
  return { from: days[0], to: days[6], days };
}

export function getMonthGridDays(year: number, monthIndex0: number): {
  from: string;
  to: string;
  cells: Array<{ dateStr: string; inMonth: boolean }>;
} {
  const firstDay = new Date(Date.UTC(year, monthIndex0, 1));
  const firstStr = firstDay.toISOString().slice(0, 10);
  // Saturday = 0 offset
  const leadingEmpty = (firstDay.getUTCDay() + 1) % 7;
  const gridStartStr = addDaysLocal(firstStr, -leadingEmpty);
  const cells: Array<{ dateStr: string; inMonth: boolean }> = [];
  for (let i = 0; i < 42; i++) {
    const dateStr = addDaysLocal(gridStartStr, i);
    const cellMonth = Number(dateStr.slice(5, 7)) - 1;
    cells.push({ dateStr, inMonth: cellMonth === monthIndex0 });
  }
  return { from: cells[0].dateStr, to: cells[41].dateStr, cells };
}
