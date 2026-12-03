'use client';

import React from 'react';
import { Modal } from '@/components/Modal';
import {
  BarChart3,
  Bell,
  Calendar,
  Eye,
  HelpCircle,
  Lock,
  Sparkles,
} from 'lucide-react';

interface CalendarGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CalendarGuideModal({ isOpen, onClose }: CalendarGuideModalProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} maxWidthClass="max-w-xl">
      <div className="max-h-[85vh] overflow-y-auto pr-1 space-y-4">
        <div className="pr-8">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <HelpCircle className="h-5 w-5 text-emerald-400" />
            <span>How to Operate Your Teacher Calendar</span>
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Quick guide to scheduling flexible tuitions, tasks, reminders, and reports.
          </p>
        </div>

        <div className="space-y-3 text-xs">
          <div className="p-3.5 rounded-xl bg-slate-900/70 border border-white/[0.08] space-y-1">
            <div className="font-bold text-white flex items-center gap-2">
              <Calendar className="h-4 w-4 text-emerald-400" />
              <span>1. Add Tuitions, Meetings, Tasks &amp; Reminders</span>
            </div>
            <p className="text-slate-300 leading-relaxed">
              Switch between <strong>Month</strong>, <strong>Week (Sat–Fri)</strong>,{' '}
              <strong>Day</strong>, and <strong>Agenda</strong> views. Click any date and press{' '}
              <strong>+ Add</strong> (or <strong>Add Event</strong>) to schedule a task, meeting,
              reminder, or extra tuition class for a specific time slot.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-900/70 border border-white/[0.08] space-y-1">
            <div className="font-bold text-white flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-amber-400" />
              <span>2. Flexible &amp; Reschedulable Times</span>
            </div>
            <p className="text-slate-300 leading-relaxed">
              Your active tuitions automatically appear on their regular weekly days. If a single
              day&apos;s time shifts, click that class, adjust the time/date (or check{' '}
              <strong>Flexible / tentative time</strong>), and save. Only that specific date is
              updated (showing <em>&ldquo;Moved from ...&rdquo;</em>) without changing your weekly
              template.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-900/70 border border-white/[0.08] space-y-1">
            <div className="font-bold text-white flex items-center gap-2">
              <Eye className="h-4 w-4 text-emerald-400" />
              <span>3. What Guardians See vs. Private Notes</span>
            </div>
            <p className="text-slate-300 leading-relaxed">
              Guardians can see scheduled &amp; rescheduled times for their linked tuitions plus any
              optional <strong>Guardian Note</strong> you add. Your{' '}
              <span className="inline-flex items-center gap-1 text-slate-200 font-semibold">
                <Lock className="h-3 w-3" /> Teacher Private Notes
              </span>
              , personal meetings, tasks, and other tuitions are strictly hidden from guardians.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-900/70 border border-white/[0.08] space-y-1">
            <div className="font-bold text-white flex items-center gap-2">
              <Bell className="h-4 w-4 text-indigo-400" />
              <span>4. Teacher-Only 10-Minute Reminders</span>
            </div>
            <p className="text-slate-300 leading-relaxed">
              By default, you receive a dashboard <strong>Reminders</strong> alert and an{' '}
              <strong>Email</strong> 10 minutes before each event starts (adjustable per event from
              5 min to 1 hour, or Off). These reminders are sent only to your teacher account.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-900/70 border border-white/[0.08] space-y-1">
            <div className="font-bold text-white flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-amber-400" />
              <span>5. Daily, Weekly &amp; Monthly Reports</span>
            </div>
            <p className="text-slate-300 leading-relaxed">
              Click <strong>Reports</strong> to inspect total planned hours, completed vs.
              rescheduled/cancelled events, category &amp; per-tuition breakdowns, and{' '}
              <strong>Export CSV</strong>.
            </p>
          </div>
        </div>

        <div className="flex justify-end pt-1">
          <button
            type="button"
            onClick={onClose}
            className="h-9 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold cursor-pointer"
          >
            Got it
          </button>
        </div>
      </div>
    </Modal>
  );
}
