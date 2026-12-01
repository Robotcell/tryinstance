'use client';

import React, { useState } from 'react';
import { Calendar, ChevronDown, ChevronUp, Clock } from 'lucide-react';

interface SchedulingEditorProps {
  startDate?: string | null;
  endDate?: string | null;
  showCountdown?: boolean;
  expirationAction?: 'hide' | 'disabled' | 'redirect';
  redirectUrl?: string | null;
  onChange: (updates: {
    startDate?: string | null;
    endDate?: string | null;
    showCountdown?: boolean;
    expirationAction?: 'hide' | 'disabled' | 'redirect';
    redirectUrl?: string | null;
  }) => void;
}

function toLocalDatetimeString(dateValue: string | Date | null | undefined): string {
  if (!dateValue) return '';
  try {
    const d = new Date(dateValue);
    if (isNaN(d.getTime())) return '';
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  } catch {
    return '';
  }
}

export function SchedulingEditor({
  startDate,
  endDate,
  showCountdown = false,
  expirationAction = 'hide',
  redirectUrl = '',
  onChange,
}: SchedulingEditorProps) {
  const [isOpen, setIsOpen] = useState(Boolean(startDate || endDate || showCountdown));

  const hasActiveSchedule = Boolean(startDate || endDate);

  return (
    <div className="mt-3 border border-zinc-200/80 rounded-xl bg-zinc-50/50 overflow-hidden">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-3 py-2 flex items-center justify-between text-left hover:bg-zinc-100/50 transition-colors"
      >
        <div className="flex items-center gap-2">
          <Clock className={`w-3.5 h-3.5 ${hasActiveSchedule ? 'text-amber-600' : 'text-zinc-400'}`} />
          <span className="text-xs font-medium text-zinc-700">
            Scheduling & Countdown Timer
          </span>
          {hasActiveSchedule && (
            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-200">
              Scheduled
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5 text-zinc-400">
          <span className="text-[11px]">{isOpen ? 'Hide' : 'Configure'}</span>
          {isOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </div>
      </button>

      {isOpen && (
        <div className="p-3 pt-2 border-t border-zinc-200/60 space-y-3 bg-white">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Start Date */}
            <div>
              <label className="block text-[10px] font-semibold text-zinc-500 uppercase tracking-wider mb-1">
                Start Date & Time (Optional)
              </label>
              <div className="relative">
                <input
                  type="datetime-local"
                  value={toLocalDatetimeString(startDate)}
                  onChange={(e) =>
                    onChange({
                      startDate: e.target.value ? new Date(e.target.value).toISOString() : null,
                    })
                  }
                  className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-zinc-200 text-zinc-800 focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white"
                />
              </div>
              <p className="text-[10px] text-zinc-400 mt-0.5">
                Item stays hidden until this time
              </p>
            </div>

            {/* End Date */}
            <div>
              <label className="block text-[10px] font-semibold text-zinc-500 uppercase tracking-wider mb-1">
                End / Expiration Date & Time
              </label>
              <div className="relative">
                <input
                  type="datetime-local"
                  value={toLocalDatetimeString(endDate)}
                  onChange={(e) =>
                    onChange({
                      endDate: e.target.value ? new Date(e.target.value).toISOString() : null,
                    })
                  }
                  className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-zinc-200 text-zinc-800 focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white"
                />
              </div>
              <p className="text-[10px] text-zinc-400 mt-0.5">
                Flash sale deadline or offer expiry
              </p>
            </div>
          </div>

          {/* Show Countdown Toggle */}
          <div className="flex items-center justify-between p-2 rounded-lg bg-zinc-50 border border-zinc-200/60">
            <div className="space-y-0.5">
              <span className="text-xs font-medium text-zinc-800 block">
                Show Live Countdown Timer
              </span>
              <span className="text-[10px] text-zinc-500 block">
                Displays an animated ticking countdown badge on the card
              </span>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={showCountdown}
                onChange={(e) => onChange({ showCountdown: e.target.checked })}
                className="sr-only peer"
              />
              <div className="w-8 h-4 bg-zinc-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-zinc-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-blue-600"></div>
            </label>
          </div>

          {/* Post Expiration Behavior */}
          <div className="space-y-2">
            <div>
              <label className="block text-[10px] font-semibold text-zinc-500 uppercase tracking-wider mb-1">
                When Expired
              </label>
              <select
                value={expirationAction}
                onChange={(e) =>
                  onChange({
                    expirationAction: e.target.value as 'hide' | 'disabled' | 'redirect',
                  })
                }
                className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-zinc-200 text-zinc-800 focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white"
              >
                <option value="hide">Hide completely from page (Default)</option>
                <option value="disabled">Show disabled card with &quot;Offer Expired&quot; badge</option>
                <option value="redirect">Redirect clicks to Waitlist or alternate URL</option>
              </select>
            </div>

            {expirationAction === 'redirect' && (
              <div>
                <label className="block text-[10px] font-semibold text-zinc-500 uppercase tracking-wider mb-1">
                  Waitlist / Redirect URL
                </label>
                <input
                  type="url"
                  value={redirectUrl || ''}
                  onChange={(e) => onChange({ redirectUrl: e.target.value })}
                  placeholder="https://example.com/waitlist"
                  className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-zinc-200 text-zinc-800 font-mono focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>
            )}
          </div>

          {hasActiveSchedule && (
            <div className="flex items-center justify-between pt-1">
              <span className="text-[10px] text-zinc-400 flex items-center gap-1">
                <Calendar className="w-3 h-3 text-zinc-400" />
                Schedule is active
              </span>
              <button
                type="button"
                onClick={() =>
                  onChange({
                    startDate: null,
                    endDate: null,
                    showCountdown: false,
                    expirationAction: 'hide',
                    redirectUrl: null,
                  })
                }
                className="text-[10px] text-rose-600 hover:underline font-medium"
              >
                Clear Schedule
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
