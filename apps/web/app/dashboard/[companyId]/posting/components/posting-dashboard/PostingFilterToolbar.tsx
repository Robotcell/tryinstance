"use client";

import React from "react";
import {
  Image as ImageIcon,
  Film,
  Layers,
  Sparkles,
  LayoutGrid,
  Kanban,
  List as ListIcon,
} from "lucide-react";
import { ViewMode } from "./types";

interface PostingFilterToolbarProps {
  filterType: string;
  setFilterType: (type: string) => void;
  viewMode: ViewMode;
  setViewMode: (mode: ViewMode) => void;
}

export function PostingFilterToolbar({
  filterType,
  setFilterType,
  viewMode,
  setViewMode,
}: PostingFilterToolbarProps) {
  return (
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-1.5 bg-white/80 backdrop-blur-md rounded-2xl border border-slate-200/80 shadow-[0_1px_0_rgba(255,255,255,0.8)_inset,0_2px_6px_rgba(15,23,42,0.03)]">
        {/* Post Type Filters with glowing colored dots */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {[
            { id: "ALL", label: "All Posts", dot: null },
            { id: "IMAGE", label: "Photos", icon: ImageIcon, dot: "bg-amber-500" },
            { id: "REEL", label: "Reels", icon: Film, dot: "bg-purple-500" },
            { id: "CAROUSEL", label: "Carousels", icon: Layers, dot: "bg-blue-500" },
            { id: "STORY", label: "Stories", icon: Sparkles, dot: "bg-rose-500" },
          ].map((item) => {
            const active = filterType === item.id;
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setFilterType(item.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold flex items-center gap-2 transition-all duration-200 ease-[cubic-bezier(0.2,0.8,0.2,1)] cursor-pointer shrink-0 active:scale-95 ${
                  active
                    ? "bg-blue-600 text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/80"
                }`}
              >
                {item.dot && (
                  <span
                    className={`w-2 h-2 rounded-full ${active ? "bg-white" : item.dot} shrink-0 transition-colors`}
                  />
                )}
                {Icon && !item.dot && <Icon className="w-3.5 h-3.5" />}
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* View Switcher (Month Grid vs 7-Day Board vs List) */}
        <div className="flex items-center gap-1 bg-slate-100/80 p-1 rounded-full self-start sm:self-auto border border-slate-200/50">
          <button
            type="button"
            onClick={() => setViewMode("month")}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all duration-200 ease-[cubic-bezier(0.2,0.8,0.2,1)] active:scale-95 cursor-pointer ${
              viewMode === "month"
                ? "bg-white text-blue-600 shadow-xs font-bold"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>Month</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode("board")}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all duration-200 ease-[cubic-bezier(0.2,0.8,0.2,1)] active:scale-95 cursor-pointer ${
              viewMode === "board"
                ? "bg-white text-blue-600 shadow-xs font-bold"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Kanban className="w-3.5 h-3.5" />
            <span>Week Board</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode("list")}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all duration-200 ease-[cubic-bezier(0.2,0.8,0.2,1)] active:scale-95 cursor-pointer ${
              viewMode === "list"
                ? "bg-white text-blue-600 shadow-xs font-bold"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <ListIcon className="w-3.5 h-3.5" />
            <span>List</span>
          </button>
        </div>
      </div>

  );
}
