'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Modal } from '@/components/Modal';
import { api } from '@/lib/api';
import { BarChart3, Download, Loader2 } from 'lucide-react';
import { CalendarReportData, getTodayDhakaStr, TYPE_LABELS, CalendarEventType } from './types';

interface ReportsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ReportsModal({ isOpen, onClose }: ReportsModalProps) {
  const [period, setPeriod] = useState<'daily' | 'weekly' | 'monthly'>('weekly');
  const [anchorDate, setAnchorDate] = useState(getTodayDhakaStr());

  const { data, isLoading } = useQuery<CalendarReportData>({
    queryKey: ['calendar-report', period, anchorDate],
    queryFn: async () => {
      const res = await api.get('/calendar/report', {
        params: { period, date: anchorDate },
      });
      return res.data.data;
    },
    enabled: isOpen,
  });

  const exportCsv = () => {
    if (!data) return;
    const rows = [
      ['Date', 'Total Events', 'Completed', 'Planned Minutes'],
      ...data.dailyBreakdown.map((d) => [
        d.localDate,
        String(d.totalEvents),
        String(d.completedCount),
        String(d.minutes),
      ]),
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tutorhub-${period}-report-${anchorDate}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} maxWidthClass="max-w-2xl">
      <div className="max-h-[85vh] overflow-y-auto pr-1 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pr-8">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-emerald-400" />
              <span>Schedule & Time Reports</span>
            </h3>
            <p className="text-xs text-slate-400">
              Daily, weekly (Sat–Fri), and monthly breakdown of your tuitions, meetings & tasks.
            </p>
          </div>
          {data && (
            <button
              type="button"
              onClick={exportCsv}
              className="h-9 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white border border-white/[0.08] flex items-center gap-1.5 cursor-pointer self-start"
            >
              <Download className="h-3.5 w-3.5 text-emerald-400" />
              <span>Export CSV</span>
            </button>
          )}
        </div>

        {/* Period & Date Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl bg-slate-900/70 border border-white/[0.06]">
          <div className="flex items-center gap-1.5">
            {(['daily', 'weekly', 'monthly'] as const).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPeriod(p)}
                className={`h-8 px-3 rounded-lg text-xs font-semibold capitalize cursor-pointer transition-colors ${
                  period === p
                    ? 'bg-emerald-500 text-slate-950'
                    : 'bg-slate-800 text-slate-300 hover:text-white'
                }`}
              >
                {p}
              </button>
            ))}
          </div>

          <input
            type="date"
            value={anchorDate}
            onChange={(e) => setAnchorDate(e.target.value)}
            className="h-8 px-2.5 rounded-lg bg-slate-800 border border-white/[0.08] text-xs text-white"
          />
        </div>

        {isLoading || !data ? (
          <div className="py-12 flex items-center justify-center text-slate-400 text-xs gap-2">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Generating report...</span>
          </div>
        ) : (
          <>
            <div className="text-[11px] text-slate-400 font-mono">
              Range: {data.summary.from} to {data.summary.to}
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3.5 rounded-xl bg-slate-900 border border-white/[0.08]">
                <div className="text-[11px] text-slate-400">Total Events</div>
                <div className="text-xl font-bold text-white font-mono mt-0.5">
                  {data.summary.totalEvents}
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-900 border border-white/[0.08]">
                <div className="text-[11px] text-slate-400">Completed</div>
                <div className="text-xl font-bold text-emerald-400 font-mono mt-0.5">
                  {data.summary.completedCount}
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-900 border border-white/[0.08]">
                <div className="text-[11px] text-slate-400">Planned Hours</div>
                <div className="text-xl font-bold text-indigo-400 font-mono mt-0.5">
                  {(data.summary.totalPlannedMinutes / 60).toFixed(1)}h
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-900 border border-white/[0.08]">
                <div className="text-[11px] text-slate-400">Rescheduled / Cancelled</div>
                <div className="text-xl font-bold text-amber-400 font-mono mt-0.5">
                  {data.summary.rescheduledCount} / {data.summary.cancelledCount}
                </div>
              </div>
            </div>

            {/* Category Breakdown */}
            <div>
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                By Category
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {(Object.keys(data.byType) as CalendarEventType[]).map((t) => (
                  <div
                    key={t}
                    className="p-2.5 rounded-xl bg-slate-900/60 border border-white/[0.06] text-xs"
                  >
                    <div className="text-slate-400 text-[11px]">{TYPE_LABELS[t]}</div>
                    <div className="font-bold text-white mt-0.5">
                      {data.byType[t].count} ({(data.byType[t].minutes / 60).toFixed(1)}h)
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Per Tuition Breakdown */}
            {data.byTuition.length > 0 && (
              <div>
                <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                  By Tuition Batch
                </h4>
                <div className="overflow-x-auto rounded-xl border border-white/[0.08]">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-900 text-slate-400 text-[11px]">
                      <tr>
                        <th className="py-2 px-3">Tuition</th>
                        <th className="py-2 px-3">Classes</th>
                        <th className="py-2 px-3">Completed</th>
                        <th className="py-2 px-3">Rescheduled</th>
                        <th className="py-2 px-3">Hours</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.06]">
                      {data.byTuition.map((tb) => (
                        <tr key={tb.tuitionId} className="bg-slate-950/40">
                          <td className="py-2 px-3 font-medium text-white">{tb.tuitionTitle}</td>
                          <td className="py-2 px-3 font-mono">{tb.totalClasses}</td>
                          <td className="py-2 px-3 font-mono text-emerald-400">
                            {tb.completedClasses}
                          </td>
                          <td className="py-2 px-3 font-mono text-amber-400">
                            {tb.rescheduledClasses}
                          </td>
                          <td className="py-2 px-3 font-mono">
                            {(tb.plannedMinutes / 60).toFixed(1)}h
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </Modal>
  );
}
