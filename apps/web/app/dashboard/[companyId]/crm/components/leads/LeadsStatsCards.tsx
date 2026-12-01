"use client";

import React from "react";
import { Users, CheckCircle2, Sparkles, Clock } from "lucide-react";

interface LeadsStatsCardsProps {
  stats: {
    total: number;
    qualified: number;
    averageScore: number;
    followUpCount?: number;
  };
}

export function LeadsStatsCards({ stats }: LeadsStatsCardsProps) {
  return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Prospects Card */}
        <div className="glass-card p-5 relative overflow-hidden group">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Total Prospects
            </span>
            <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center">
              <Users size={16} />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900 tracking-tight font-display tnum">
              {stats.total.toLocaleString()}
            </span>
          </div>
          <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
            <span>Captured across Instagram channels</span>
          </div>
        </div>

        {/* High-Intent Qualified Card */}
        <div className="glass-card p-5 relative overflow-hidden group">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              High-Intent Qualified
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 size={16} />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900 tracking-tight font-display tnum">
              {stats.qualified.toLocaleString()}
            </span>
            <span className="inline-flex items-center text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200/60">
              {stats.total > 0 ? `${((stats.qualified / stats.total) * 100).toFixed(0)}% rate` : '0%'}
            </span>
          </div>
          <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
            <span>Passes buyer qualification criteria</span>
          </div>
        </div>

        {/* AI Intent Score Card */}
        <div className="glass-card p-5 relative overflow-hidden group">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Avg. AI Intent Score
            </span>
            <div className="w-8 h-8 rounded-xl bg-blue-500/10 text-blue-600 flex items-center justify-center">
              <Sparkles size={16} />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900 tracking-tight font-display tnum">
              {stats.averageScore.toFixed(0)}
            </span>
            <span className="text-xs font-medium text-slate-400">/ 100</span>
          </div>
          <div className="w-full bg-slate-200/70 rounded-full h-1.5 mt-3 overflow-hidden">
            <div
              className="bg-gradient-to-r from-blue-600 to-indigo-600 h-full rounded-full transition-all duration-700 ease-out"
              style={{ width: `${Math.min(100, Math.max(0, stats.averageScore))}%` }}
            />
          </div>
        </div>

        {/* Needs Follow-Up Card */}
        <div className="glass-card p-5 relative overflow-hidden group">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Needs Follow-Up
            </span>
            <div className="w-8 h-8 rounded-xl bg-indigo-500/10 text-indigo-600 flex items-center justify-center">
              <Clock size={16} />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900 tracking-tight font-display tnum">
              {(stats.followUpCount ?? 0).toLocaleString()}
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-full border border-indigo-200/60">
              {(stats.followUpCount ?? 0) > 0 ? "Active Queue" : "Clear"}
            </span>
          </div>
          <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
            <span>Scheduled follow-ups in queue</span>
          </div>
        </div>
      </div>
  );
}
