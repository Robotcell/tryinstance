"use client";

import React from "react";
import { ScheduledPost, DAYS_OF_WEEK } from "./types";

interface WeekBoardViewProps {
  weekBoardDays: Date[];
  filteredPosts: ScheduledPost[];
  selectedDate: Date;
  setSelectedDate: (date: Date) => void;
  handleDropOnDate: (date: Date) => Promise<void>;
  setDraggedPostId: (id: string | null) => void;
}

export function WeekBoardView({
  weekBoardDays,
  filteredPosts,
  selectedDate,
  setSelectedDate,
  handleDropOnDate,
  setDraggedPostId,
}: WeekBoardViewProps) {
  return (
            <div className="grid grid-cols-7 gap-3 min-h-[460px]">
              {weekBoardDays.map((dayDate, colIdx) => {
                const dayStart = new Date(dayDate.getFullYear(), dayDate.getMonth(), dayDate.getDate()).getTime();
                const dayEnd = dayStart + 86400000;
                const colPosts = filteredPosts.filter((p) => {
                  const t = new Date(p.scheduledAt).getTime();
                  return t >= dayStart && t < dayEnd;
                });

                const isToday =
                  dayDate.getDate() === new Date().getDate() &&
                  dayDate.getMonth() === new Date().getMonth() &&
                  dayDate.getFullYear() === new Date().getFullYear();

                return (
                  <div
                    key={colIdx}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => handleDropOnDate(dayDate)}
                    className="flex flex-col bg-slate-50/70 rounded-[20px] border border-slate-200/70 p-3 min-h-[460px] transition-all duration-200 hover:border-slate-300"
                  >
                    {/* Column Header */}
                    <div className="text-center pb-2 mb-2 border-b border-slate-200/60">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                        {DAYS_OF_WEEK[colIdx]}
                      </span>
                      <span
                        className={`text-sm font-extrabold font-mono inline-flex items-center justify-center w-7 h-7 rounded-full mt-0.5 tabular-nums ${
                          isToday ? "bg-blue-600 text-white shadow-xs" : "text-slate-800"
                        }`}
                      >
                        {dayDate.getDate()}
                      </span>
                    </div>

                    {/* Column Posts Stack */}
                    <div className="flex-1 space-y-2 overflow-y-auto pr-0.5">
                      {colPosts.map((post) => (
                        <div
                          key={post.id}
                          draggable
                          onDragStart={() => setDraggedPostId(post.id)}
                          className="p-2.5 bg-white rounded-xl border border-slate-200/80 shadow-2xs cursor-grab active:cursor-grabbing hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 ease-[cubic-bezier(0.2,0.8,0.2,1)] space-y-2"
                        >
                          {post.mediaUrls[0] && (
                            <div className="aspect-video w-full rounded-lg overflow-hidden bg-slate-100 relative shadow-2xs">
                              <img src={post.mediaUrls[0]} alt="" className="w-full h-full object-cover" />
                              <span className="absolute top-1.5 right-1.5 px-2 py-0.5 bg-black/75 backdrop-blur-xs text-white text-[9px] rounded-full font-mono uppercase font-semibold">
                                {post.mediaType}
                              </span>
                            </div>
                          )}
                          <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono">
                            <span className="tabular-nums">
                              {new Date(post.scheduledAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                                post.status === "PUBLISHED"
                                  ? "bg-emerald-50 text-emerald-700"
                                  : post.status === "FAILED"
                                  ? "bg-rose-50 text-rose-700"
                                  : post.status === "DRAFT"
                                  ? "bg-slate-100 text-slate-700 border border-slate-200/80"
                                  : "bg-blue-50 text-blue-700"
                              }`}
                            >
                              {post.status}
                            </span>
                          </div>
                          {post.caption && (
                            <p className="text-xs text-slate-700 line-clamp-2 leading-relaxed">
                              {post.caption}
                            </p>
                          )}
                        </div>
                      ))}

                      {colPosts.length === 0 && (
                        <div className="h-28 border border-dashed border-slate-200/90 rounded-xl flex items-center justify-center text-slate-400 text-[11px]">
                          Drop post here
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
  );
}
