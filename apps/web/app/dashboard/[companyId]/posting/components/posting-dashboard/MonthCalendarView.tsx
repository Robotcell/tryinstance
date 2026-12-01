"use client";

import React from "react";
import { Plus } from "lucide-react";
import { ScheduledPost, CalendarGridDay, DAYS_OF_WEEK } from "./types";

interface MonthCalendarViewProps {
  monthCalendarGrid: CalendarGridDay[];
  selectedDate: Date;
  setSelectedDate: (date: Date) => void;
  filteredPosts: ScheduledPost[];
  handleDropOnDate: (date: Date) => Promise<void>;
  setDraggedPostId: (id: string | null) => void;
  onOpenComposerForDate: (date: Date) => void;
}

export function MonthCalendarView({
  monthCalendarGrid,
  selectedDate,
  setSelectedDate,
  filteredPosts,
  handleDropOnDate,
  setDraggedPostId,
  onOpenComposerForDate,
}: MonthCalendarViewProps) {
  return (
            <div>
              {/* Day header */}
              <div className="grid grid-cols-7 gap-2 mb-2 px-1 text-center text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                {DAYS_OF_WEEK.map((d) => (
                  <div key={d} className="py-1">
                    {d}
                  </div>
                ))}
              </div>

              {/* 35/42 Day Grid */}
              <div className="grid grid-cols-7 gap-2">
                {monthCalendarGrid.map((cell, idx) => {
                  const cellDate = cell.date;
                  const isToday =
                    cellDate.getDate() === new Date().getDate() &&
                    cellDate.getMonth() === new Date().getMonth() &&
                    cellDate.getFullYear() === new Date().getFullYear();

                  const isSelected =
                    cellDate.getDate() === selectedDate.getDate() &&
                    cellDate.getMonth() === selectedDate.getMonth() &&
                    cellDate.getFullYear() === selectedDate.getFullYear();

                  // Posts for this cell
                  const cellDayStart = new Date(cellDate.getFullYear(), cellDate.getMonth(), cellDate.getDate()).getTime();
                  const cellDayEnd = cellDayStart + 86400000;
                  const dayPosts = filteredPosts.filter((p) => {
                    const t = new Date(p.scheduledAt).getTime();
                    return t >= cellDayStart && t < cellDayEnd;
                  });

                  return (
                    <div
                      key={idx}
                      onClick={() => setSelectedDate(cellDate)}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={() => handleDropOnDate(cellDate)}
                      className={`min-h-[112px] p-2 rounded-[20px] border transition-all duration-200 ease-[cubic-bezier(0.2,0.8,0.2,1)] cursor-pointer relative group flex flex-col justify-between select-none ${
                        isSelected
                          ? "bg-blue-50/80 border-blue-500 shadow-sm ring-2 ring-blue-500/20 text-slate-900"
                          : cell.isCurrentMonth
                          ? "bg-white/70 hover:bg-white border-slate-200/70 hover:border-slate-300 hover:shadow-xs hover:-translate-y-[1px]"
                          : "bg-slate-50/30 text-slate-300 border-slate-100/80"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className={`w-7 h-7 rounded-full inline-flex items-center justify-center font-bold text-xs tabular-nums transition-transform duration-200 group-hover:scale-105 ${
                            isToday
                              ? "bg-blue-600 text-white shadow-xs ring-2 ring-blue-500/30"
                              : isSelected
                              ? "bg-blue-100 text-blue-700 font-extrabold"
                              : "text-slate-700"
                          }`}
                        >
                          {cellDate.getDate()}
                        </span>

                        {/* Floating Quick hover add button (.sch-day__add) */}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onOpenComposerForDate(cellDate);
                          }}
                          className="w-7 h-7 rounded-full bg-blue-600 hover:bg-blue-700 active:scale-90 text-white flex items-center justify-center shadow-xs transition-all duration-200 ease-[cubic-bezier(0.2,0.8,0.2,1)] opacity-0 group-hover:opacity-100 scale-90 group-hover:scale-100 hover:scale-110 z-10 cursor-pointer"
                          title="Schedule for this day"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Post Chips (.sch-chip) */}
                      <div className="space-y-1 mt-1 flex-1">
                        {dayPosts.slice(0, 2).map((post) => (
                          <div
                            key={post.id}
                            draggable
                            onDragStart={() => setDraggedPostId(post.id)}
                            className={`px-2 py-1 rounded-lg text-[10px] font-semibold truncate flex items-center gap-1.5 shadow-2xs hover:shadow-xs hover:-translate-y-0.5 transition-all duration-150 ease-[cubic-bezier(0.2,0.8,0.2,1)] cursor-grab active:cursor-grabbing ${
                              post.status === "PUBLISHED"
                                ? "bg-emerald-50/90 text-emerald-800 border border-emerald-200/70"
                                : post.status === "FAILED"
                                ? "bg-rose-50/90 text-rose-800 border border-rose-200/70"
                                : post.status === "DRAFT"
                                ? "bg-slate-100/90 text-slate-700 border border-slate-200/80"
                                : "bg-blue-50/90 text-blue-800 border border-blue-200/70"
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                                post.status === "PUBLISHED"
                                  ? "bg-emerald-500"
                                  : post.status === "FAILED"
                                  ? "bg-rose-500"
                                  : post.status === "DRAFT"
                                  ? "bg-slate-400"
                                  : "bg-blue-500"
                              }`}
                            />
                            <span className="font-mono text-[9px] text-slate-500 tabular-nums">
                              {new Date(post.scheduledAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                            </span>
                            <span className="truncate">{post.caption || post.mediaType}</span>
                          </div>
                        ))}
                        {dayPosts.length > 2 && (
                          <span className="text-[10px] font-bold text-slate-500 hover:text-blue-600 transition-colors px-1 pt-0.5 block">
                            +{dayPosts.length - 2} more
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
  );
}
