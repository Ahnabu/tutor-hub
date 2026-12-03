'use client';

import React, { useState, useMemo } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { showErrorToast, showSuccessToast } from '@/lib/errorHandler';
import {
  BarChart3,
  Bell,
  Calendar as CalendarIcon,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Edit3,
  HelpCircle,
  Loader2,
  Plus,
  Sparkles,
} from 'lucide-react';
import {
  addDaysLocal,
  CalendarFeedItem,
  COLOR_STYLES,
  formatDateWithDay,
  formatTime12h,
  getMonthGridDays,
  getSatWeekRange,
  getTodayDhakaStr,
  TeacherReminderNotification,
  TYPE_LABELS,
} from './types';
import { EventModal } from './EventModal';
import { ReportsModal } from './ReportsModal';
import { CalendarGuideModal } from './CalendarGuideModal';

interface TuitionOption {
  _id: string;
  title: string;
}

interface TeacherCalendarViewProps {
  tuitions: TuitionOption[];
}

type ViewMode = 'month' | 'week' | 'day' | 'agenda';

const WEEKDAY_HEADERS = ['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export function TeacherCalendarView({ tuitions }: TeacherCalendarViewProps) {
  const queryClient = useQueryClient();
  const todayStr = getTodayDhakaStr();

  const [viewMode, setViewMode] = useState<ViewMode>('month');
  const [selectedDate, setSelectedDate] = useState<string>(todayStr);
  const [cursorYear, setCursorYear] = useState<number>(Number(todayStr.slice(0, 4)));
  const [cursorMonth0, setCursorMonth0] = useState<number>(Number(todayStr.slice(5, 7)) - 1);

  const [isEventModalOpen, setIsEventModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<CalendarFeedItem | null>(null);
  const [isReportsOpen, setIsReportsOpen] = useState(false);
  const [isRemindersOpen, setIsRemindersOpen] = useState(false);
  const [isGuideOpen, setIsGuideOpen] = useState(false);

  // Compute query date range based on viewMode
  const { from, to, monthCells, weekDays } = useMemo(() => {
    const monthData = getMonthGridDays(cursorYear, cursorMonth0);
    const weekData = getSatWeekRange(selectedDate);
    if (viewMode === 'week') {
      return {
        from: weekData.from,
        to: weekData.to,
        monthCells: monthData.cells,
        weekDays: weekData.days,
      };
    }
    if (viewMode === 'day') {
      return {
        from: selectedDate,
        to: selectedDate,
        monthCells: monthData.cells,
        weekDays: weekData.days,
      };
    }
    return {
      from: monthData.from,
      to: monthData.to,
      monthCells: monthData.cells,
      weekDays: weekData.days,
    };
  }, [viewMode, cursorYear, cursorMonth0, selectedDate]);

  const { data: events = [], isLoading } = useQuery<CalendarFeedItem[]>({
    queryKey: ['teacher-calendar', from, to],
    queryFn: async () => {
      const res = await api.get('/calendar', { params: { from, to } });
      return res.data.data.events;
    },
  });

  const { data: remindersData } = useQuery<{
    reminders: TeacherReminderNotification[];
    unreadCount: number;
  }>({
    queryKey: ['teacher-calendar-reminders'],
    queryFn: async () => {
      const res = await api.get('/calendar/reminders');
      return res.data.data;
    },
    refetchInterval: 60000,
  });

  const eventsByDate = useMemo(() => {
    const map = new Map<string, CalendarFeedItem[]>();
    for (const ev of events) {
      const list = map.get(ev.localDate) || [];
      list.push(ev);
      map.set(ev.localDate, list);
    }
    return map;
  }, [events]);

  const selectedDayEvents = eventsByDate.get(selectedDate) || [];

  const handleNavigate = (dir: -1 | 1) => {
    if (viewMode === 'month' || viewMode === 'agenda') {
      const dt = new Date(Date.UTC(cursorYear, cursorMonth0 + dir, 1));
      setCursorYear(dt.getUTCFullYear());
      setCursorMonth0(dt.getUTCMonth());
    } else if (viewMode === 'week') {
      const next = addDaysLocal(selectedDate, dir * 7);
      setSelectedDate(next);
      setCursorYear(Number(next.slice(0, 4)));
      setCursorMonth0(Number(next.slice(5, 7)) - 1);
    } else {
      const next = addDaysLocal(selectedDate, dir);
      setSelectedDate(next);
      setCursorYear(Number(next.slice(0, 4)));
      setCursorMonth0(Number(next.slice(5, 7)) - 1);
    }
  };

  const handleToday = () => {
    const t = getTodayDhakaStr();
    setSelectedDate(t);
    setCursorYear(Number(t.slice(0, 4)));
    setCursorMonth0(Number(t.slice(5, 7)) - 1);
  };

  const openCreateForDate = (dateStr: string) => {
    setSelectedDate(dateStr);
    setEditingEvent(null);
    setIsEventModalOpen(true);
  };

  const openEditEvent = (ev: CalendarFeedItem) => {
    setEditingEvent(ev);
    setIsEventModalOpen(true);
  };

  const handleQuickComplete = async (ev: CalendarFeedItem) => {
    try {
      if (ev.isVirtual && ev.tuitionId && ev.occurrenceDate) {
        await api.post('/calendar/override-tuition', {
          tuitionId: ev.tuitionId,
          occurrenceDate: ev.occurrenceDate,
          localDate: ev.localDate,
          startTime: ev.startTime,
          endTime: ev.endTime,
          status: 'COMPLETED',
        });
      } else {
        await api.patch(`/calendar/${ev.id}`, { status: 'COMPLETED' });
      }
      showSuccessToast('Marked as completed');
      queryClient.invalidateQueries({ queryKey: ['teacher-calendar'] });
    } catch (err) {
      showErrorToast(err, 'Failed to update event status');
    }
  };

  const handleMarkRemindersRead = async () => {
    try {
      await api.post('/calendar/reminders/read');
      queryClient.invalidateQueries({ queryKey: ['teacher-calendar-reminders'] });
    } catch {
      // ignore
    }
  };

  const headerTitle =
    viewMode === 'day'
      ? formatDateWithDay(selectedDate, 'long')
      : `${MONTH_NAMES[cursorMonth0]} ${cursorYear}`;

  return (
    <div className="space-y-4">
      {/* Top Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 p-4 rounded-2xl bg-slate-900/60 border border-white/[0.08] backdrop-blur-xl">
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => handleNavigate(-1)}
              className="h-9 w-9 rounded-xl bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-200 cursor-pointer"
              aria-label="Previous"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleToday}
              className="h-9 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white cursor-pointer"
            >
              Today
            </button>
            <button
              type="button"
              onClick={() => handleNavigate(1)}
              className="h-9 w-9 rounded-xl bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-200 cursor-pointer"
              aria-label="Next"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <h2 className="text-base sm:text-lg font-bold text-white ml-1 flex items-center gap-2">
            <CalendarIcon className="h-4 w-4 text-emerald-400" />
            <span>{headerTitle}</span>
          </h2>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* View Mode Switcher */}
          <div className="flex items-center bg-slate-950/80 p-1 rounded-xl border border-white/[0.08]">
            {(['month', 'week', 'day', 'agenda'] as ViewMode[]).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setViewMode(m)}
                className={`h-7 px-2.5 rounded-lg text-xs font-semibold capitalize cursor-pointer transition-colors ${
                  viewMode === m
                    ? 'bg-emerald-500 text-slate-950'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {m}
              </button>
            ))}
          </div>

          {/* Teacher Reminders Bell */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setIsRemindersOpen((prev) => !prev);
                if (!isRemindersOpen && (remindersData?.unreadCount ?? 0) > 0) {
                  handleMarkRemindersRead();
                }
              }}
              className="h-9 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white border border-white/[0.08] flex items-center gap-1.5 cursor-pointer relative"
            >
              <Bell className="h-3.5 w-3.5 text-indigo-400" />
              <span className="hidden sm:inline">Reminders</span>
              {(remindersData?.unreadCount ?? 0) > 0 && (
                <span className="h-4 min-w-4 px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center">
                  {remindersData?.unreadCount}
                </span>
              )}
            </button>

            {isRemindersOpen && (
              <div className="absolute right-0 mt-2 w-72 sm:w-80 bg-[#0D1322] border border-white/[0.12] rounded-2xl shadow-2xl p-3 z-40">
                <div className="flex items-center justify-between mb-2 pb-2 border-b border-white/[0.06]">
                  <span className="text-xs font-bold text-white">
                    Teacher Event Reminders (10m before)
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsRemindersOpen(false)}
                    className="text-[11px] text-slate-400 hover:text-white cursor-pointer"
                  >
                    Close
                  </button>
                </div>
                <div className="max-h-60 overflow-y-auto space-y-2">
                  {(remindersData?.reminders ?? []).length === 0 ? (
                    <p className="text-xs text-slate-400 py-3 text-center">
                      No upcoming reminders yet.
                    </p>
                  ) : (
                    remindersData?.reminders.map((r) => (
                      <div
                        key={r._id}
                        className="p-2.5 rounded-xl bg-slate-900/80 border border-white/[0.06] text-xs"
                      >
                        <div className="font-semibold text-white">{r.title}</div>
                        <div className="text-slate-400 text-[11px] mt-0.5">{r.body}</div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* How to Operate Button */}
          <button
            type="button"
            onClick={() => setIsGuideOpen(true)}
            className="h-9 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white border border-white/[0.08] flex items-center gap-1.5 cursor-pointer"
            title="How to operate the calendar"
          >
            <HelpCircle className="h-3.5 w-3.5 text-emerald-400" />
            <span className="hidden sm:inline">How to Use</span>
          </button>

          {/* Reports Button */}
          <button
            type="button"
            onClick={() => setIsReportsOpen(true)}
            className="h-9 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white border border-white/[0.08] flex items-center gap-1.5 cursor-pointer"
          >
            <BarChart3 className="h-3.5 w-3.5 text-amber-400" />
            <span>Reports</span>
          </button>

          {/* Add Event Button */}
          <button
            type="button"
            onClick={() => openCreateForDate(selectedDate)}
            className="h-9 px-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="h-4 w-4 stroke-[2.5]" />
            <span>Add Event</span>
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="py-16 flex items-center justify-center text-slate-400 text-xs gap-2">
          <Loader2 className="h-4 w-4 animate-spin" />
          <span>Loading calendar...</span>
        </div>
      ) : (
        <>
          {/* MONTH VIEW (Samsung Calendar Style: Grid + Selected Day Panel) */}
          {viewMode === 'month' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="lg:col-span-2 rounded-2xl bg-slate-900/60 border border-white/[0.08] overflow-hidden">
                <div className="grid grid-cols-7 border-b border-white/[0.08] bg-slate-950/60">
                  {WEEKDAY_HEADERS.map((d) => (
                    <div
                      key={d}
                      className="py-2 text-center text-[11px] font-bold text-slate-400 uppercase"
                    >
                      {d}
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-7">
                  {monthCells.map(({ dateStr, inMonth }) => {
                    const dayEvents = eventsByDate.get(dateStr) || [];
                    const isToday = dateStr === todayStr;
                    const isSelected = dateStr === selectedDate;
                    return (
                      <div
                        key={dateStr}
                        onClick={() => setSelectedDate(dateStr)}
                        className={`min-h-[60px] sm:min-h-[96px] p-1 sm:p-1.5 border-b border-r border-white/[0.05] cursor-pointer transition-colors ${
                          isSelected
                            ? 'bg-emerald-500/10'
                            : inMonth
                            ? 'hover:bg-white/[0.03]'
                            : 'bg-slate-950/40 opacity-45'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span
                            className={`text-[11px] font-mono font-bold h-5 w-5 rounded-full flex items-center justify-center ${
                              isToday
                                ? 'bg-emerald-500 text-slate-950'
                                : isSelected
                                ? 'text-emerald-300'
                                : 'text-slate-300'
                            }`}
                          >
                            {Number(dateStr.slice(8, 10))}
                          </span>
                          {dayEvents.length > 0 && (
                            <span className="sm:hidden text-[9px] font-mono text-slate-400">
                              {dayEvents.length}
                            </span>
                          )}
                        </div>
                        {/* Mobile: compact dots */}
                        <div className="flex items-center gap-1 flex-wrap sm:hidden">
                          {dayEvents.slice(0, 4).map((ev) => {
                            const style = COLOR_STYLES[ev.color] || COLOR_STYLES.indigo;
                            return (
                              <span
                                key={ev.id}
                                className={`h-1.5 w-1.5 rounded-full ${style.dot}`}
                              />
                            );
                          })}
                        </div>
                        {/* Tablet/Desktop: full event pills */}
                        <div className="hidden sm:block space-y-1">
                          {dayEvents.slice(0, 3).map((ev) => {
                            const style = COLOR_STYLES[ev.color] || COLOR_STYLES.indigo;
                            return (
                              <div
                                key={ev.id}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  openEditEvent(ev);
                                }}
                                className={`px-1.5 py-0.5 rounded text-[10px] truncate border ${
                                  style.pill
                                } ${ev.isFlexibleTime ? 'border-dashed' : ''} ${
                                  ev.status === 'CANCELLED' ? 'line-through opacity-50' : ''
                                }`}
                              >
                                {ev.startTime} {ev.title}
                              </div>
                            );
                          })}
                          {dayEvents.length > 3 && (
                            <div className="text-[10px] text-slate-400 pl-1">
                              +{dayEvents.length - 3} more
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Selected Day Agenda Drawer/Panel */}
              <div className="rounded-2xl bg-slate-900/60 border border-white/[0.08] p-4 flex flex-col">
                <div className="flex items-center justify-between mb-3 pb-2 border-b border-white/[0.06]">
                  <div>
                    <div className="text-xs text-slate-400">Selected Day</div>
                    <div className="text-sm font-bold text-white">
                      {formatDateWithDay(selectedDate, 'long')}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => openCreateForDate(selectedDate)}
                    className="h-8 px-2.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add</span>
                  </button>
                </div>

                <div className="space-y-2.5 flex-1 overflow-y-auto max-h-[480px]">
                  {selectedDayEvents.length === 0 ? (
                    <div className="py-10 text-center text-xs text-slate-500">
                      No tasks, meetings, or tuitions on this day.
                    </div>
                  ) : (
                    selectedDayEvents.map((ev) => (
                      <EventCard
                        key={ev.id}
                        ev={ev}
                        onEdit={() => openEditEvent(ev)}
                        onComplete={() => handleQuickComplete(ev)}
                      />
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* WEEK VIEW */}
          {viewMode === 'week' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3">
              {weekDays.map((d, idx) => {
                const dayEvents = eventsByDate.get(d) || [];
                const isToday = d === todayStr;
                return (
                  <div
                    key={d}
                    className={`rounded-2xl border p-3 flex flex-col min-h-[220px] ${
                      isToday
                        ? 'bg-emerald-500/5 border-emerald-500/30'
                        : 'bg-slate-900/60 border-white/[0.08]'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2 pb-2 border-b border-white/[0.06]">
                      <div>
                        <div className="text-[11px] font-bold text-slate-400">
                          {WEEKDAY_HEADERS[idx]}
                        </div>
                        <div className="text-xs font-mono font-bold text-white">{d.slice(5)}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => openCreateForDate(d)}
                        className="h-6 w-6 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div className="space-y-2">
                      {dayEvents.map((ev) => (
                        <EventCard
                          key={ev.id}
                          ev={ev}
                          compact
                          onEdit={() => openEditEvent(ev)}
                          onComplete={() => handleQuickComplete(ev)}
                        />
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* DAY VIEW */}
          {viewMode === 'day' && (
            <div className="rounded-2xl bg-slate-900/60 border border-white/[0.08] p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-white">
                  Schedule for {formatDateWithDay(selectedDate, 'long')}
                </h3>
                <button
                  type="button"
                  onClick={() => openCreateForDate(selectedDate)}
                  className="h-8 px-3 rounded-lg bg-emerald-500 text-slate-950 text-xs font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>New Event</span>
                </button>
              </div>
              {selectedDayEvents.length === 0 ? (
                <div className="py-12 text-center text-xs text-slate-500">
                  Nothing scheduled for {selectedDate}. Click &ldquo;New Event&rdquo; to add a
                  tuition, meeting, or task.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {selectedDayEvents.map((ev) => (
                    <EventCard
                      key={ev.id}
                      ev={ev}
                      onEdit={() => openEditEvent(ev)}
                      onComplete={() => handleQuickComplete(ev)}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* AGENDA VIEW */}
          {viewMode === 'agenda' && (
            <div className="rounded-2xl bg-slate-900/60 border border-white/[0.08] p-5 space-y-2.5">
              {events.length === 0 ? (
                <div className="py-12 text-center text-xs text-slate-500">
                  No events in this period.
                </div>
              ) : (
                events.map((ev) => (
                  <EventCard
                    key={ev.id}
                    ev={ev}
                    showDate
                    onEdit={() => openEditEvent(ev)}
                    onComplete={() => handleQuickComplete(ev)}
                  />
                ))
              )}
            </div>
          )}
        </>
      )}

      {isEventModalOpen && (
        <EventModal
          key={editingEvent?.id || `new_${selectedDate}`}
          isOpen={isEventModalOpen}
          onClose={() => setIsEventModalOpen(false)}
          onSaved={() => {
            queryClient.invalidateQueries({ queryKey: ['teacher-calendar'] });
            queryClient.invalidateQueries({ queryKey: ['calendar-report'] });
          }}
          defaultDate={selectedDate}
          editingEvent={editingEvent}
          tuitions={tuitions}
        />
      )}

      <ReportsModal isOpen={isReportsOpen} onClose={() => setIsReportsOpen(false)} />
      <CalendarGuideModal isOpen={isGuideOpen} onClose={() => setIsGuideOpen(false)} />
    </div>
  );
}

function EventCard({
  ev,
  compact = false,
  showDate = false,
  onEdit,
  onComplete,
}: {
  ev: CalendarFeedItem;
  compact?: boolean;
  showDate?: boolean;
  onEdit: () => void;
  onComplete: () => void;
}) {
  const style = COLOR_STYLES[ev.color] || COLOR_STYLES.indigo;
  return (
    <div
      className={`p-3 rounded-xl bg-slate-950/70 border border-white/[0.07] border-l-4 ${style.border} space-y-1.5`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${style.badge}`}>
              {TYPE_LABELS[ev.type]}
            </span>
            {ev.isFlexibleTime && (
              <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-amber-500/15 text-amber-300 flex items-center gap-0.5">
                <Sparkles className="h-2.5 w-2.5" /> Flexible
              </span>
            )}
            {ev.status === 'RESCHEDULED' && (
              <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-indigo-500/20 text-indigo-300">
                Rescheduled
              </span>
            )}
            {ev.status === 'COMPLETED' && (
              <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/20 text-emerald-300">
                Done
              </span>
            )}
          </div>
          <div
            className={`font-semibold text-white mt-1 truncate ${
              compact ? 'text-xs' : 'text-sm'
            } ${ev.status === 'CANCELLED' ? 'line-through opacity-50' : ''}`}
          >
            {ev.title}
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {ev.status !== 'COMPLETED' && ev.status !== 'CANCELLED' && (
            <button
              type="button"
              onClick={onComplete}
              title="Mark as completed"
              className="h-7 w-7 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/30 text-emerald-400 flex items-center justify-center cursor-pointer"
            >
              <Check className="h-3.5 w-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={onEdit}
            title="Edit or reschedule"
            className="h-7 w-7 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center cursor-pointer"
          >
            <Edit3 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="flex items-center gap-2 text-[11px] text-slate-400 font-mono">
        <Clock className="h-3 w-3 shrink-0" />
        {showDate && <span className="text-slate-200 font-sans font-semibold">{formatDateWithDay(ev.localDate, 'short')} •</span>}
        <span>
          {formatTime12h(ev.startTime)} – {formatTime12h(ev.endTime)}
        </span>
      </div>

      {ev.originalStartTime && (
        <div className="text-[10px] text-slate-500">
          Moved from {formatTime12h(ev.originalStartTime)}
        </div>
      )}

      {!compact && ev.teacherNotes && (
        <p className="text-[11px] text-slate-400 line-clamp-2 pt-0.5">{ev.teacherNotes}</p>
      )}
    </div>
  );
}
