"use client";

import React from "react";
import { Clock, Calendar, CheckCircle2, AlertCircle } from "lucide-react";

interface PostingStatsCardsProps {
  kpis: {
    todayCount: number;
    weekCount: number;
    publishedCount: number;
    alertCount: number;
  };
}

export function PostingStatsCards({ kpis }: PostingStatsCardsProps) {
  return (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 bg-white/80 backdrop-blur-xl rounded-[22px] border border-slate-200/70 shadow-[0_1px_0_rgba(255,255,255,0.9)_inset,0_12px_24px_-16px_rgba(15,23,42,0.06)] hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 ease-[cubic-bezier(0.2,0.8,0.2,1)] flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold shadow-2xs">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
              Today's Queue
            </span>
            <span className="text-xl font-extrabold text-slate-900 font-display">
              {kpis.todayCount}
            </span>
          </div>
        </div>

        <div className="p-4 bg-white/80 backdrop-blur-xl rounded-[22px] border border-slate-200/70 shadow-[0_1px_0_rgba(255,255,255,0.9)_inset,0_12px_24px_-16px_rgba(15,23,42,0.06)] hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 ease-[cubic-bezier(0.2,0.8,0.2,1)] flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold shadow-2xs">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
              This Week
            </span>
            <span className="text-xl font-extrabold text-slate-900 font-display">
              {kpis.weekCount}
            </span>
          </div>
        </div>

        <div className="p-4 bg-white/80 backdrop-blur-xl rounded-[22px] border border-slate-200/70 shadow-[0_1px_0_rgba(255,255,255,0.9)_inset,0_12px_24px_-16px_rgba(15,23,42,0.06)] hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 ease-[cubic-bezier(0.2,0.8,0.2,1)] flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold shadow-2xs">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
              Published Live
            </span>
            <span className="text-xl font-extrabold text-slate-900 font-display">
              {kpis.publishedCount}
            </span>
          </div>
        </div>

        <div className="p-4 bg-white/80 backdrop-blur-xl rounded-[22px] border border-slate-200/70 shadow-[0_1px_0_rgba(255,255,255,0.9)_inset,0_12px_24px_-16px_rgba(15,23,42,0.06)] hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 ease-[cubic-bezier(0.2,0.8,0.2,1)] flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center font-bold shadow-2xs">
            <AlertCircle className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
              Publishing Alerts
            </span>
            <span className="text-xl font-extrabold text-slate-900 font-display">
              {kpis.alertCount}
            </span>
          </div>
        </div>
      </div>

  );
}
