'use client';

import React, { useMemo } from 'react';
import { Calendar as CalendarIcon, Clock } from 'lucide-react';
import {
  formatTime12h,
  getMonthGridDays,
  getTodayDhakaStr,
  getWeekdayCodeFromDateStr,
} from './types';

interface TuitionSchedulePreviewProps {
  selectedWeeklyDays: string[];
  onToggleDay: (dayId: string) => void;
  onSetDays: (days: string[]) => void;
  preferredTime: string;
  onChangeTime: (time: string) => void;
  durationMinutes: number;
  onChangeDuration: (minutes: number) => void;
}

const WEEK_DAY_OPTIONS = [
  { id: 'SAT', label: 'Sat' },
  { id: 'SUN', label: 'Sun' },
  { id: 'MON', label: 'Mon' },
  { id: 'TUE', label: 'Tue' },
  { id: 'WED', label: 'Wed' },
  { id: 'THU', label: 'Thu' },
  { id: 'FRI', label: 'Fri' },
];

export function TuitionSchedulePreview({
  selectedWeeklyDays,
  onToggleDay,
  onSetDays,
  preferredTime,
  onChangeTime,
  durationMinutes,
  onChangeDuration,
}: TuitionSchedulePreviewProps) {
  const todayStr = getTodayDhakaStr();
  const year = Number(todayStr.slice(0, 4));
  const month0 = Number(todayStr.slice(5, 7)) - 1;

  const { cells } = useMemo(() => getMonthGridDays(year, month0), [year, month0]);

  const monthLabel = useMemo(() => {
    return new Intl.DateTimeFormat('en-US', {
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(new Date(Date.UTC(year, month0, 1)));
  }, [year, month0]);

  return (
    <div className="p-3.5 rounded-xl bg-slate-950/70 border border-emerald-500/20 space-y-3">
      {/* Header & Quick Presets */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <span className="text-xs text-slate-200 font-semibold flex items-center gap-1.5">
          <CalendarIcon className="h-3.5 w-3.5 text-emerald-400" />
          <span>Repetition Days &amp; Class Time</span>
        </span>
        <div className="flex items-center gap-1 flex-wrap">
          <button
            type="button"
            onClick={() => onSetDays(['SAT', 'MON', 'WED'])}
            className="px-2 py-1 rounded-md bg-slate-900 hover:bg-slate-800 border border-white/[0.08] text-[10px] text-slate-300 cursor-pointer"
          >
            Sat/Mon/Wed
          </button>
          <button
            type="button"
            onClick={() => onSetDays(['SUN', 'TUE', 'THU'])}
            className="px-2 py-1 rounded-md bg-slate-900 hover:bg-slate-800 border border-white/[0.08] text-[10px] text-slate-300 cursor-pointer"
          >
            Sun/Tue/Thu
          </button>
          <button
            type="button"
            onClick={() => onSetDays(['SAT', 'SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI'])}
            className="px-2 py-1 rounded-md bg-slate-900 hover:bg-slate-800 border border-white/[0.08] text-[10px] text-slate-300 cursor-pointer"
          >
            Daily
          </button>
        </div>
      </div>

      {/* 7-day Repetition Buttons */}
      <div className="grid grid-cols-7 gap-1.5">
        {WEEK_DAY_OPTIONS.map((day) => {
          const isSelected = selectedWeeklyDays.includes(day.id);
          return (
            <button
              key={day.id}
              type="button"
              onClick={() => onToggleDay(day.id)}
              className={`h-9 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-center border ${
                isSelected
                  ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                  : 'bg-slate-900 border-white/[0.06] text-slate-400 hover:text-white hover:border-white/[0.15]'
              }`}
            >
              {day.label}
            </button>
          );
        })}
      </div>

      {/* Time & Duration Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <div>
          <label
            htmlFor="create-tuition-time"
            className="block text-[11px] text-slate-400 mb-1 flex items-center gap-1"
          >
            <Clock className="h-3 w-3 text-emerald-400" />
            <span>Class Start Time</span>
          </label>
          <input
            id="create-tuition-time"
            type="time"
            value={preferredTime}
            onChange={(e) => onChangeTime(e.target.value)}
            className="w-full h-9 px-3 rounded-lg bg-slate-900 border border-white/[0.08] text-xs text-white focus:outline-none focus:border-emerald-500"
          />
        </div>

        <div>
          <label
            htmlFor="create-tuition-duration"
            className="block text-[11px] text-slate-400 mb-1"
          >
            Duration
          </label>
          <select
            id="create-tuition-duration"
            value={durationMinutes}
            onChange={(e) => onChangeDuration(Number(e.target.value))}
            className="w-full h-9 px-3 rounded-lg bg-slate-900 border border-white/[0.08] text-xs text-white focus:outline-none focus:border-emerald-500"
          >
            <option value={45}>45 minutes</option>
            <option value={60}>1 hour (60m)</option>
            <option value={90}>1.5 hours (90m)</option>
            <option value={120}>2 hours (120m)</option>
            <option value={150}>2.5 hours (150m)</option>
          </select>
        </div>
      </div>

      {/* Live Mini Calendar Preview */}
      <div className="rounded-xl bg-slate-900/80 border border-white/[0.06] p-2.5">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-bold text-slate-200">
            Calendar Preview — {monthLabel}
          </span>
          <span className="text-[10px] font-mono text-emerald-400">
            {preferredTime ? formatTime12h(preferredTime) : '4:00 PM'} ({durationMinutes}m)
          </span>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center mb-1">
          {WEEK_DAY_OPTIONS.map((d) => (
            <div key={d.id} className="text-[9px] font-bold text-slate-500 uppercase">
              {d.label}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {cells.map(({ dateStr, inMonth }) => {
            const code = getWeekdayCodeFromDateStr(dateStr);
            const isClassDay = inMonth && selectedWeeklyDays.includes(code);
            const isToday = dateStr === todayStr;
            return (
              <div
                key={dateStr}
                className={`h-6 rounded-md text-[10px] font-mono flex items-center justify-center border ${
                  isClassDay
                    ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300 font-bold'
                    : inMonth
                    ? 'bg-slate-950/50 border-transparent text-slate-400'
                    : 'border-transparent text-slate-700'
                } ${isToday ? 'ring-1 ring-amber-400/70' : ''}`}
                title={isClassDay ? `${dateStr} at ${formatTime12h(preferredTime)}` : dateStr}
              >
                {Number(dateStr.slice(8, 10))}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
