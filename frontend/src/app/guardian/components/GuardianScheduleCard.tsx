'use client';

import React, { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Calendar, ChevronLeft, ChevronRight, Clock, HelpCircle, Loader2, Sparkles } from 'lucide-react';
import {
  addDaysLocal,
  formatDateWithDay,
  formatTime12h,
  getSatWeekRange,
  getTodayDhakaStr,
} from '@/app/teacher/components/calendar/types';

interface GuardianScheduleItem {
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
  status: 'SCHEDULED' | 'COMPLETED' | 'RESCHEDULED' | 'CANCELLED';
  guardianNote?: string;
}

export function GuardianScheduleCard({ enabled }: { enabled: boolean }) {
  const [anchorDate, setAnchorDate] = useState(getTodayDhakaStr());
  const [showGuide, setShowGuide] = useState(false);

  const { from, to } = useMemo(() => {
    const wk = getSatWeekRange(anchorDate);
    return { from: wk.from, to: addDaysLocal(wk.to, 7) }; // 2-week rolling window
  }, [anchorDate]);

  const { data: events = [], isLoading } = useQuery<GuardianScheduleItem[]>({
    queryKey: ['guardian-calendar', from, to],
    queryFn: async () => {
      const res = await api.get('/guardian/calendar', { params: { from, to } });
      return res.data.data.events;
    },
    enabled,
  });

  return (
    <section className="mt-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Calendar className="h-5 w-5 text-emerald-400" />
            <span>Upcoming Class Schedule</span>
          </h2>
          <p className="text-xs text-slate-400">
            Selected &amp; rescheduled tuition times set by your tutors ({from} to {to}).
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowGuide((prev) => !prev)}
            className="h-8 px-2.5 rounded-lg bg-slate-900 border border-white/[0.08] text-xs font-semibold text-slate-300 hover:text-white flex items-center gap-1 cursor-pointer"
            title="How this schedule works"
          >
            <HelpCircle className="h-3.5 w-3.5 text-emerald-400" />
            <span className="hidden sm:inline">Guide</span>
          </button>
          <button
            type="button"
            onClick={() => setAnchorDate(addDaysLocal(anchorDate, -7))}
            className="h-8 w-8 rounded-lg bg-slate-900 border border-white/[0.08] flex items-center justify-center text-slate-300 hover:text-white cursor-pointer"
            aria-label="Previous week"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setAnchorDate(getTodayDhakaStr())}
            className="h-8 px-3 rounded-lg bg-slate-900 border border-white/[0.08] text-xs font-semibold text-white cursor-pointer"
          >
            This Week
          </button>
          <button
            type="button"
            onClick={() => setAnchorDate(addDaysLocal(anchorDate, 7))}
            className="h-8 w-8 rounded-lg bg-slate-900 border border-white/[0.08] flex items-center justify-center text-slate-300 hover:text-white cursor-pointer"
            aria-label="Next week"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {showGuide && (
        <div className="mb-4 p-3.5 rounded-2xl bg-slate-900/80 border border-emerald-500/20 text-xs text-slate-300 space-y-1">
          <div className="font-bold text-white">How Your Class Schedule Works</div>
          <p>
            • <strong>Regular classes</strong> appear automatically on your tutor&apos;s weekly days.{' '}
            • <strong>Rescheduled</strong> shows when your tutor shifted a single day&apos;s time (including the original time).{' '}
            • <strong>Flexible</strong> means the exact time is tentative and may adjust.
          </p>
        </div>
      )}

      {isLoading ? (
        <div className="p-8 rounded-2xl bg-slate-900/60 border border-white/[0.08] flex items-center justify-center gap-2 text-xs text-slate-400">
          <Loader2 className="h-4 w-4 animate-spin text-emerald-400" />
          <span>Loading class schedule...</span>
        </div>
      ) : events.length === 0 ? (
        <div className="p-8 rounded-2xl bg-slate-900/60 border border-white/[0.08] text-center text-xs text-slate-400">
          No scheduled classes found in this 2-week window.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {events.map((ev) => (
            <div
              key={ev.id}
              className={`p-4 rounded-2xl bg-slate-900/60 border border-white/[0.08] space-y-2 ${
                ev.status === 'CANCELLED' ? 'opacity-60' : ''
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-emerald-400">
                  {formatDateWithDay(ev.localDate, 'short')}
                </span>
                <div className="flex items-center gap-1">
                  {ev.isFlexibleTime && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/15 text-amber-300 flex items-center gap-0.5">
                      <Sparkles className="h-2.5 w-2.5" /> Flexible
                    </span>
                  )}
                  {ev.status === 'RESCHEDULED' && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-indigo-500/20 text-indigo-300">
                      Rescheduled
                    </span>
                  )}
                  {ev.status === 'CANCELLED' && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-rose-500/20 text-rose-300">
                      Cancelled
                    </span>
                  )}
                  {ev.status === 'COMPLETED' && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/20 text-emerald-300">
                      Completed
                    </span>
                  )}
                </div>
              </div>

              <div>
                <h3
                  className={`text-sm font-bold text-white ${
                    ev.status === 'CANCELLED' ? 'line-through' : ''
                  }`}
                >
                  {ev.tuitionTitle}
                </h3>
                <p className="text-[11px] text-slate-400">Tutor: {ev.teacherName}</p>
              </div>

              <div className="flex items-center gap-1.5 text-xs font-mono text-slate-200">
                <Clock className="h-3.5 w-3.5 text-emerald-400" />
                <span>
                  {formatTime12h(ev.startTime)} – {formatTime12h(ev.endTime)}
                </span>
              </div>

              {ev.originalStartTime && (
                <div className="text-[11px] text-indigo-300">
                  Moved from {formatTime12h(ev.originalStartTime)}
                  {ev.originalLocalDate && ev.originalLocalDate !== ev.localDate
                    ? ` (${ev.originalLocalDate})`
                    : ''}
                </div>
              )}

              {ev.guardianNote && (
                <div className="p-2 rounded-xl bg-slate-950/70 border border-white/[0.06] text-[11px] text-slate-300">
                  {ev.guardianNote}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
