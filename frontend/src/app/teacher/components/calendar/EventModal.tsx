'use client';

import React, { useState } from 'react';
import { Modal } from '@/components/Modal';
import { api } from '@/lib/api';
import { showErrorToast, showSuccessToast } from '@/lib/errorHandler';
import {
  Bell,
  Clock,
  Loader2,
  Lock,
  Sparkles,
  Trash2,
  Eye,
} from 'lucide-react';
import {
  CalendarEventColor,
  CalendarEventStatus,
  CalendarEventType,
  CalendarFeedItem,
} from './types';

interface TuitionOption {
  _id: string;
  title: string;
}

interface EventModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaved: () => void;
  defaultDate: string;
  editingEvent: CalendarFeedItem | null;
  tuitions: TuitionOption[];
}

export function EventModal({
  isOpen,
  onClose,
  onSaved,
  defaultDate,
  editingEvent,
  tuitions,
}: EventModalProps) {
  const [type, setType] = useState<CalendarEventType>(editingEvent?.type ?? 'TASK');
  const [tuitionId, setTuitionId] = useState<string>(editingEvent?.tuitionId || '');
  const [title, setTitle] = useState(editingEvent?.title ?? '');
  const [localDate, setLocalDate] = useState(editingEvent?.localDate ?? defaultDate);
  const [startTime, setStartTime] = useState(editingEvent?.startTime ?? '16:00');
  const [endTime, setEndTime] = useState(editingEvent?.endTime ?? '17:00');
  const [isFlexibleTime, setIsFlexibleTime] = useState(editingEvent?.isFlexibleTime ?? false);
  const [status, setStatus] = useState<CalendarEventStatus>(editingEvent?.status ?? 'SCHEDULED');
  const [color, setColor] = useState<CalendarEventColor>(editingEvent?.color ?? 'amber');
  const [teacherNotes, setTeacherNotes] = useState(editingEvent?.teacherNotes || '');
  const [guardianNote, setGuardianNote] = useState(editingEvent?.guardianNote || '');
  const [visibleToGuardian, setVisibleToGuardian] = useState(
    editingEvent?.visibleToGuardian ?? false
  );
  const [reminderMinutesBefore, setReminderMinutesBefore] = useState<number>(
    editingEvent?.reminderMinutesBefore ?? 10
  );
  const [remindInApp, setRemindInApp] = useState(editingEvent?.reminderChannels?.inApp ?? true);
  const [remindEmail, setRemindEmail] = useState(editingEvent?.reminderChannels?.email ?? true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleTypeChange = (nextType: CalendarEventType) => {
    setType(nextType);
    if (nextType === 'TUITION_CLASS') {
      setColor('emerald');
      setVisibleToGuardian(true);
      if (!tuitionId && tuitions.length > 0) {
        setTuitionId(tuitions[0]._id);
        if (!title) setTitle(tuitions[0].title);
      }
    } else if (nextType === 'MEETING') {
      setColor('indigo');
      setVisibleToGuardian(false);
    } else if (nextType === 'TASK') {
      setColor('amber');
      setVisibleToGuardian(false);
    } else {
      setColor('rose');
      setVisibleToGuardian(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const reminderChannels = { inApp: remindInApp, email: remindEmail };

      if (editingEvent?.isVirtual && editingEvent.tuitionId && editingEvent.occurrenceDate) {
        // Override this recurring tuition occurrence
        await api.post('/calendar/override-tuition', {
          tuitionId: editingEvent.tuitionId,
          occurrenceDate: editingEvent.occurrenceDate,
          localDate,
          startTime,
          endTime,
          status:
            status === 'SCHEDULED' &&
            (localDate !== editingEvent.localDate || startTime !== editingEvent.startTime)
              ? 'RESCHEDULED'
              : status,
          isFlexibleTime,
          teacherNotes: teacherNotes.trim() || undefined,
          guardianNote: guardianNote.trim() || undefined,
          visibleToGuardian,
          reminderMinutesBefore,
          reminderChannels,
        });
        showSuccessToast('Tuition schedule updated for this date');
      } else if (editingEvent && !editingEvent.isVirtual) {
        await api.patch(`/calendar/${editingEvent.id}`, {
          tuitionId: tuitionId || null,
          type,
          title: title.trim(),
          localDate,
          startTime,
          endTime,
          isFlexibleTime,
          status,
          color,
          teacherNotes: teacherNotes.trim(),
          guardianNote: guardianNote.trim(),
          visibleToGuardian,
          reminderMinutesBefore,
          reminderChannels,
        });
        showSuccessToast('Calendar event updated');
      } else {
        await api.post('/calendar', {
          tuitionId: tuitionId || null,
          type,
          title: title.trim(),
          localDate,
          startTime,
          endTime,
          isFlexibleTime,
          color,
          teacherNotes: teacherNotes.trim() || undefined,
          guardianNote: guardianNote.trim() || undefined,
          visibleToGuardian,
          reminderMinutesBefore,
          reminderChannels,
        });
        showSuccessToast('Added to calendar');
      }

      onSaved();
      onClose();
    } catch (err) {
      showErrorToast(err, 'Failed to save calendar event');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!editingEvent || editingEvent.isVirtual) return;
    setIsSubmitting(true);
    try {
      await api.delete(`/calendar/${editingEvent.id}`);
      showSuccessToast('Event removed from calendar');
      onSaved();
      onClose();
    } catch (err) {
      showErrorToast(err, 'Failed to delete event');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} maxWidthClass="max-w-lg">
      <div className="max-h-[85vh] overflow-y-auto pr-1">
        <h3 className="text-lg font-bold text-white mb-1">
          {editingEvent?.isVirtual
            ? 'Reschedule / Edit Tuition Slot'
            : editingEvent
            ? 'Edit Calendar Event'
            : 'Add Calendar Event'}
        </h3>
        <p className="text-xs text-slate-400 mb-4">
          {editingEvent?.isVirtual
            ? 'Changes apply only to this date without altering your weekly tuition template.'
            : 'Schedule a tuition class, meeting, or task with flexible time & teacher reminders.'}
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Type Pills */}
          {!editingEvent?.isVirtual && (
            <div className="grid grid-cols-4 gap-1.5">
              {(['TUITION_CLASS', 'MEETING', 'TASK', 'REMINDER'] as CalendarEventType[]).map(
                (t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => handleTypeChange(t)}
                    className={`h-9 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                      type === t
                        ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300'
                        : 'bg-slate-900 border-white/[0.08] text-slate-400 hover:text-white'
                    }`}
                  >
                    {t === 'TUITION_CLASS'
                      ? 'Tuition'
                      : t === 'MEETING'
                      ? 'Meeting'
                      : t === 'TASK'
                      ? 'Task'
                      : 'Reminder'}
                  </button>
                )
              )}
            </div>
          )}

          {/* Tuition Link */}
          {(type === 'TUITION_CLASS' || editingEvent?.isVirtual) && (
            <div>
              <label
                htmlFor="event-tuition"
                className="block text-[11px] font-medium text-slate-400 mb-1"
              >
                Linked Tuition
              </label>
              <select
                id="event-tuition"
                name="tuitionId"
                value={tuitionId}
                disabled={Boolean(editingEvent?.isVirtual)}
                onChange={(e) => {
                  const nextId = e.target.value;
                  setTuitionId(nextId);
                  const found = tuitions.find((x) => x._id === nextId);
                  if (found && !title) setTitle(found.title);
                }}
                className="w-full h-10 px-3 rounded-xl bg-slate-900 border border-white/[0.08] text-xs text-white focus:outline-none focus:border-emerald-500"
              >
                <option value="">-- Select Tuition (Optional) --</option>
                {tuitions.map((t) => (
                  <option key={t._id} value={t._id}>
                    {t.title}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Title */}
          <div>
            <label
              htmlFor="event-title"
              className="block text-[11px] font-medium text-slate-400 mb-1"
            >
              Title *
            </label>
            <input
              id="event-title"
              name="title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Physics Class / Parent Meeting / Prepare Notes"
              className="w-full h-10 px-3 rounded-xl bg-slate-900 border border-white/[0.08] text-xs text-white focus:outline-none focus:border-emerald-500"
            />
          </div>

          {/* Date & Time */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div>
              <label
                htmlFor="event-date"
                className="block text-[11px] font-medium text-slate-400 mb-1"
              >
                Date
              </label>
              <input
                id="event-date"
                name="localDate"
                type="date"
                required
                value={localDate}
                onChange={(e) => setLocalDate(e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-slate-900 border border-white/[0.08] text-xs text-white focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label
                htmlFor="event-start-time"
                className="block text-[11px] font-medium text-slate-400 mb-1"
              >
                Start Time
              </label>
              <input
                id="event-start-time"
                name="startTime"
                type="time"
                required
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-slate-900 border border-white/[0.08] text-xs text-white focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label
                htmlFor="event-end-time"
                className="block text-[11px] font-medium text-slate-400 mb-1"
              >
                End Time
              </label>
              <input
                id="event-end-time"
                name="endTime"
                type="time"
                required
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-slate-900 border border-white/[0.08] text-xs text-white focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          {/* Flexible time + Status */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl bg-slate-900/70 border border-white/[0.06]">
            <label className="flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={isFlexibleTime}
                onChange={(e) => setIsFlexibleTime(e.target.checked)}
                className="rounded border-slate-600 bg-slate-800 text-emerald-500"
              />
              <Sparkles className="h-3.5 w-3.5 text-amber-400" />
              <span>Flexible / tentative time (may shift)</span>
            </label>

            {editingEvent && (
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as CalendarEventStatus)}
                className="h-8 px-2.5 rounded-lg bg-slate-800 border border-white/[0.08] text-xs text-white"
              >
                <option value="SCHEDULED">Scheduled</option>
                <option value="RESCHEDULED">Rescheduled</option>
                <option value="COMPLETED">Completed</option>
                <option value="CANCELLED">Cancelled</option>
              </select>
            )}
          </div>

          {/* Color Tags */}
          {!editingEvent?.isVirtual && (
            <div className="flex items-center gap-2">
              <span className="text-[11px] text-slate-400">Color:</span>
              {(['emerald', 'indigo', 'amber', 'rose', 'slate'] as CalendarEventColor[]).map(
                (c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setColor(c)}
                    className={`h-6 w-6 rounded-full border-2 transition-transform cursor-pointer ${
                      c === 'emerald'
                        ? 'bg-emerald-500'
                        : c === 'indigo'
                        ? 'bg-indigo-500'
                        : c === 'amber'
                        ? 'bg-amber-500'
                        : c === 'rose'
                        ? 'bg-rose-500'
                        : 'bg-slate-500'
                    } ${color === c ? 'border-white scale-110' : 'border-transparent opacity-60'}`}
                    aria-label={`Color ${c}`}
                  />
                )
              )}
            </div>
          )}

          {/* Teacher Private Notes */}
          <div>
            <label
              htmlFor="event-teacher-notes"
              className="flex items-center gap-1.5 text-[11px] font-medium text-slate-300 mb-1"
            >
              <Lock className="h-3 w-3 text-slate-400" />
              <span>Teacher Private Notes (only visible to you)</span>
            </label>
            <textarea
              id="event-teacher-notes"
              name="teacherNotes"
              rows={2}
              value={teacherNotes}
              onChange={(e) => setTeacherNotes(e.target.value)}
              placeholder="Personal prep notes, agenda, or reminders..."
              className="w-full p-2.5 rounded-xl bg-slate-900 border border-white/[0.08] text-xs text-white focus:outline-none focus:border-emerald-500"
            />
          </div>

          {/* Guardian Visibility & Note */}
          {tuitionId && (
            <div className="p-3 rounded-xl bg-emerald-500/5 border border-emerald-500/20 space-y-2">
              <label className="flex items-center gap-2 text-xs text-emerald-300 font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={visibleToGuardian}
                  onChange={(e) => setVisibleToGuardian(e.target.checked)}
                  className="rounded border-emerald-600 bg-slate-900 text-emerald-500"
                />
                <Eye className="h-3.5 w-3.5" />
                <span>Show this time on Guardian&apos;s account</span>
              </label>

              {visibleToGuardian && (
                <input
                  type="text"
                  value={guardianNote}
                  onChange={(e) => setGuardianNote(e.target.value)}
                  placeholder="Optional note for guardian (e.g. Shifted to 6:30 PM today)"
                  className="w-full h-9 px-3 rounded-lg bg-slate-900 border border-white/[0.08] text-xs text-white focus:outline-none focus:border-emerald-500"
                />
              )}
            </div>
          )}

          {/* Teacher-Only Pre-Event Reminder */}
          <div className="p-3 rounded-xl bg-indigo-500/5 border border-indigo-500/20 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-indigo-300 flex items-center gap-1.5">
                <Bell className="h-3.5 w-3.5" />
                <span>Teacher Reminder (only for you)</span>
              </span>
              <select
                value={reminderMinutesBefore}
                onChange={(e) => setReminderMinutesBefore(Number(e.target.value))}
                className="h-8 px-2.5 rounded-lg bg-slate-900 border border-white/[0.08] text-xs text-white"
              >
                <option value={0}>Off</option>
                <option value={5}>5 min before</option>
                <option value={10}>10 min before</option>
                <option value={15}>15 min before</option>
                <option value={30}>30 min before</option>
                <option value={60}>1 hour before</option>
              </select>
            </div>

            {reminderMinutesBefore > 0 && (
              <div className="flex items-center gap-4 text-[11px] text-slate-300">
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={remindInApp}
                    onChange={(e) => setRemindInApp(e.target.checked)}
                  />
                  <span>Dashboard notification</span>
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={remindEmail}
                    onChange={(e) => setRemindEmail(e.target.checked)}
                  />
                  <span>Email</span>
                </label>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center justify-between gap-3 pt-2">
            {editingEvent && !editingEvent.isVirtual ? (
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleDelete}
                className="h-10 px-3.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 text-xs font-semibold flex items-center gap-1.5 border border-rose-500/20 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Delete</span>
              </button>
            ) : (
              <div />
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="h-10 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="h-10 px-5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                {isSubmitting ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Clock className="h-3.5 w-3.5" />
                )}
                <span>Save Event</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </Modal>
  );
}
