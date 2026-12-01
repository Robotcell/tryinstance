"use client";

import React from "react";
import { Search, X, LayoutGrid, Kanban, Download, Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import { ViewMode, QualifiedFilter, InteractionFilter } from "./types";

interface LeadsToolbarProps {
  search: string;
  setSearch: (val: string) => void;
  viewMode: ViewMode;
  setViewMode: (val: ViewMode) => void;
  handleOpenExportModal: (format: "csv" | "xml") => void;
  qualifiedFilter: QualifiedFilter;
  setQualifiedFilter: (val: QualifiedFilter) => void;
  interactionFilter: InteractionFilter;
  setInteractionFilter: (val: InteractionFilter) => void;
  needsFollowUp: boolean;
  setNeedsFollowUp: (val: boolean | ((prev: boolean) => boolean)) => void;
  assigneeFilter?: string;
  setAssigneeFilter?: (val: string) => void;
  teamMembers?: Array<{ id: string; name: string | null; email: string; role: string }>;
  canFilterByTeammate?: boolean;
  setPage: (val: number) => void;
  visibleCount: number;
  totalCount: number;
}

export function LeadsToolbar({
  search,
  setSearch,
  viewMode,
  setViewMode,
  handleOpenExportModal,
  qualifiedFilter,
  setQualifiedFilter,
  interactionFilter,
  setInteractionFilter,
  needsFollowUp,
  setNeedsFollowUp,
  assigneeFilter = 'all',
  setAssigneeFilter,
  teamMembers = [],
  canFilterByTeammate = false,
  setPage,
  visibleCount,
  totalCount,
}: LeadsToolbarProps) {
  return (
      <div className="glass-panel p-3.5 space-y-3">
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
          {/* Search Bar */}
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search by username, name, or keywords..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-9 py-2 bg-white/80 border border-slate-200 rounded-xl text-xs sm:text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition-all shadow-xs"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5"
              >
                <X size={14} />
              </button>
            )}
          </div>

          {/* Right Controls: View Toggle (Table vs Kanban) & Export */}
          <div className="flex items-center gap-2.5 flex-wrap justify-between lg:justify-end">
            {/* View Mode Switcher: Table vs Kanban */}
            <div className="seg-track">
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={cn(
                  "flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs transition-all cursor-pointer",
                  viewMode === 'table' ? "seg-pill-active" : "text-slate-600 hover:text-slate-900"
                )}
              >
                <LayoutGrid size={14} />
                Table
              </button>
              <button
                type="button"
                onClick={() => setViewMode('kanban')}
                className={cn(
                  "flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs transition-all cursor-pointer",
                  viewMode === 'kanban' ? "seg-pill-active" : "text-slate-600 hover:text-slate-900"
                )}
              >
                <Kanban size={14} />
                Pipeline Board
              </button>
            </div>

            {/* Export Buttons */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleOpenExportModal('csv')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white/90 hover:bg-white text-slate-700 border border-slate-200 rounded-xl shadow-xs hover:border-slate-300 transition-all cursor-pointer"
                title="Export CSV with custom fields"
              >
                <Download size={13} />
                CSV
              </button>
              <button
                type="button"
                onClick={() => handleOpenExportModal('xml')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white/90 hover:bg-white text-slate-700 border border-slate-200 rounded-xl shadow-xs hover:border-slate-300 transition-all cursor-pointer"
                title="Export XML with custom fields"
              >
                <Download size={13} />
                XML
              </button>
            </div>
          </div>
        </div>

        {/* Filter Chips Row */}
        <div className="flex items-center gap-2 flex-wrap pt-1 border-t border-slate-200/50">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mr-1">
            Filter:
          </span>

          {/* Status chips */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              type="button"
              onClick={() => { setQualifiedFilter('all'); setNeedsFollowUp(false); setPage(1); }}
              className={cn(
                "px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer border",
                qualifiedFilter === 'all' && !needsFollowUp
                  ? "bg-blue-600 text-white border-blue-600 shadow-xs shadow-blue-500/20"
                  : "bg-white/80 text-slate-600 border-slate-200 hover:bg-white"
              )}
            >
              All Leads
            </button>
            <button
              type="button"
              onClick={() => { setQualifiedFilter('qualified'); setNeedsFollowUp(false); setPage(1); }}
              className={cn(
                "px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer border",
                qualifiedFilter === 'qualified' && !needsFollowUp
                  ? "bg-emerald-600 text-white border-emerald-600 shadow-xs"
                  : "bg-white/80 text-slate-600 border-slate-200 hover:bg-white"
              )}
            >
              Qualified Only
            </button>
            <button
              type="button"
              onClick={() => { setQualifiedFilter('pending'); setNeedsFollowUp(false); setPage(1); }}
              className={cn(
                "px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer border",
                qualifiedFilter === 'pending' && !needsFollowUp
                  ? "bg-blue-600 text-white border-blue-600 shadow-xs shadow-blue-500/20"
                  : "bg-white/80 text-slate-600 border-slate-200 hover:bg-white"
              )}
            >
              Pending Verification
            </button>
            <button
              type="button"
              onClick={() => { setNeedsFollowUp(!needsFollowUp); setPage(1); }}
              className={cn(
                "px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer border flex items-center gap-1",
                needsFollowUp
                  ? "bg-rose-600 text-white border-rose-600 shadow-xs"
                  : "bg-white/80 text-slate-600 border-slate-200 hover:bg-white"
              )}
            >
              <Clock size={12} />
              Needs Follow-Up
            </button>
          </div>

          <div className="h-4 w-px bg-slate-200 mx-1 hidden sm:block" />

          {/* Assigned To Filter */}
          {setAssigneeFilter && (
            <select
              value={assigneeFilter}
              onChange={(e) => { setAssigneeFilter(e.target.value); setPage(1); }}
              className="px-2.5 py-1 rounded-lg text-xs font-medium bg-white/80 text-slate-700 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 cursor-pointer"
              title="Filter by assigned teammate"
            >
              <option value="all">Assigned: All</option>
              <option value="me">Assigned to Me</option>
              <option value="unassigned">Unassigned</option>
              {canFilterByTeammate && teamMembers.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name || m.email}
                </option>
              ))}
            </select>
          )}

          {/* Source Chips */}
          <div className="flex items-center gap-1.5 flex-wrap">
            {(['all', 'DM', 'FOLLOW', 'COMMENT', 'LIVE_COMMENT', 'STORY'] as const).map((source) => (
              <button
                key={source}
                type="button"
                onClick={() => { setInteractionFilter(source); setPage(1); }}
                className={cn(
                  "px-2.5 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer border",
                  interactionFilter === source
                    ? "bg-blue-600 text-white border-blue-600 font-semibold shadow-xs shadow-blue-500/20"
                    : "bg-white/70 text-slate-500 border-slate-200 hover:bg-white"
                )}
              >
                {source === 'all'
                  ? 'All Channels'
                  : source === 'DM'
                    ? 'Direct Messages'
                    : source === 'FOLLOW'
                      ? 'Followers'
                      : source === 'COMMENT'
                        ? 'Post Comments'
                        : source === 'LIVE_COMMENT'
                          ? 'Live Comments'
                          : 'Stories & Mentions'}
              </button>
            ))}
          </div>

          <div className="ml-auto text-xs text-slate-500 tnum font-medium">
            <span className="font-bold text-slate-900">{visibleCount}</span> visible of{' '}
            <span className="font-bold text-slate-900">{totalCount.toLocaleString()}</span>
          </div>
        </div>
      </div>
  );
}
