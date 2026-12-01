"use client";

import React from "react";
import { Calendar, Plus, Send, ExternalLink, Trash2 } from "lucide-react";
import { ScheduledPost } from "./types";

interface DayAgendaSidebarProps {
  selectedDate: Date;
  selectedDayPosts: ScheduledPost[];
  handlePublishNow: (id: string) => Promise<void>;
  handleDeletePost: (id: string) => void;
  onOpenComposer: () => void;
}

export function DayAgendaSidebar({
  selectedDate,
  selectedDayPosts,
  handlePublishNow,
  handleDeletePost,
  onOpenComposer,
}: DayAgendaSidebarProps) {
  return (
        <div className="lg:col-span-4 bg-white/85 backdrop-blur-xl rounded-[26px] border border-slate-200/70 p-5 sm:p-6 shadow-[0_1px_0_rgba(255,255,255,0.9)_inset,0_20px_45px_-24px_rgba(15,23,42,0.08)] sticky top-6">
          <div className="flex items-center justify-between pb-3.5 mb-4 border-b border-slate-100">
            <div>
              <h3 className="text-base font-extrabold text-slate-900 tracking-tight font-display">
                {selectedDate.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}
              </h3>
              <p className="text-[11px] text-slate-500 font-medium">
                {selectedDayPosts.length} post{selectedDayPosts.length === 1 ? "" : "s"} scheduled
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenComposer}
              className="w-8 h-8 rounded-full bg-blue-600 hover:bg-blue-700 active:scale-90 text-white flex items-center justify-center transition-all duration-200 ease-[cubic-bezier(0.2,0.8,0.2,1)] shadow-xs hover:shadow-md hover:scale-105 cursor-pointer"
              title="Add post for this date"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          {/* Agenda Post Queue for Selected Day */}
          <div className="space-y-3 max-h-[560px] overflow-y-auto pr-1">
            {selectedDayPosts.map((post) => (
              <div
                key={post.id}
                className="p-3.5 bg-white/95 rounded-[18px] border border-slate-200/80 space-y-2.5 hover:border-slate-300 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 ease-[cubic-bezier(0.2,0.8,0.2,1)] group"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-slate-800 tabular-nums">
                      {new Date(post.scheduledAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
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

                  <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
                    {post.publishedUrl && (
                      <a
                        href={post.publishedUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="p-1.5 text-slate-400 hover:text-slate-800 rounded-lg hover:bg-slate-100 active:scale-90 transition-all duration-150"
                        title="View on Instagram"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                    {post.status === "SCHEDULED" && (
                      <button
                        type="button"
                        onClick={() => handlePublishNow(post.id)}
                        className="p-1.5 text-blue-600 hover:text-blue-700 rounded-lg hover:bg-blue-50 active:scale-90 transition-all duration-150 cursor-pointer"
                        title="Publish immediately"
                      >
                        <Send className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDeletePost(post.id)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 active:scale-90 transition-all duration-150 cursor-pointer"
                      title="Delete post"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {post.mediaUrls[0] && (
                  <div className="aspect-video w-full rounded-xl overflow-hidden bg-slate-100 relative shadow-2xs">
                    <img src={post.mediaUrls[0]} alt="" className="w-full h-full object-cover" />
                    <span className="absolute bottom-1.5 right-1.5 px-2 py-0.5 rounded-full bg-black/75 backdrop-blur-xs text-white text-[9px] font-mono uppercase font-semibold">
                      {post.mediaType}
                    </span>
                  </div>
                )}

                {post.caption && (
                  <p className="text-xs text-slate-700 line-clamp-3 leading-relaxed">
                    {post.caption}
                  </p>
                )}

                {post.errorMessage && (
                  <p className="text-[11px] text-rose-600 bg-rose-50 p-2.5 rounded-xl leading-snug border border-rose-100">
                    Error: {post.errorMessage}
                  </p>
                )}
              </div>
            ))}

            {selectedDayPosts.length === 0 && (
              <div className="py-14 text-center text-slate-400 space-y-3">
                <div className="w-12 h-12 mx-auto rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400">
                  <Calendar className="w-6 h-6 stroke-[1.5]" />
                </div>
                <p className="text-xs font-medium">No posts scheduled for this day.</p>
                <button
                  type="button"
                  onClick={onOpenComposer}
                  className="inline-flex items-center gap-1.5 text-xs text-blue-600 font-bold hover:underline cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Schedule one now
                </button>
              </div>
            )}
          </div>
        </div>
  );
}
