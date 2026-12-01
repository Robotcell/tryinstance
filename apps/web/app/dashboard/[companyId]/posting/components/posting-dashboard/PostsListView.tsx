"use client";

import React from "react";
import { Calendar, Send, ExternalLink, Trash2 } from "lucide-react";
import { ScheduledPost } from "./types";

interface PostsListViewProps {
  filteredPosts: ScheduledPost[];
  handlePublishNow: (id: string) => Promise<void>;
  handleDeletePost: (id: string) => void;
}

export function PostsListView({
  filteredPosts,
  handlePublishNow,
  handleDeletePost,
}: PostsListViewProps) {
  return (
            <div className="space-y-2">
              {filteredPosts.map((post) => (
                <div
                  key={post.id}
                  className="p-3.5 bg-white rounded-2xl border border-slate-200/80 shadow-2xs hover:shadow-md hover:border-slate-300 hover:-translate-y-0.5 transition-all duration-200 ease-[cubic-bezier(0.2,0.8,0.2,1)] flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {post.coverUrl || post.mediaUrls[0] ? (
                      <div className="w-12 h-12 rounded-xl overflow-hidden bg-slate-100 shrink-0 shadow-2xs">
                        <img src={post.coverUrl || post.mediaUrls[0]} alt="" className="w-full h-full object-cover" />
                      </div>
                    ) : (
                      <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400 shrink-0">
                        <Calendar className="w-5 h-5" />
                      </div>
                    )}

                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-900 uppercase tracking-wider font-mono">
                          {post.mediaType}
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
                      <p className="text-xs text-slate-600 truncate mt-0.5 max-w-md">
                        {post.caption || "No caption provided"}
                      </p>
                      <span className="text-[11px] text-slate-400 font-mono">
                        {new Date(post.scheduledAt).toLocaleString("en-US", {
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    {post.publishedUrl && (
                      <a
                        href={post.publishedUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="p-2 text-slate-400 hover:text-slate-800 rounded-xl hover:bg-slate-100 active:scale-90 transition-all duration-150"
                        title="View on Instagram"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    )}
                    {post.status === "SCHEDULED" && (
                      <button
                        type="button"
                        onClick={() => handlePublishNow(post.id)}
                        className="p-2 text-blue-600 hover:text-blue-700 rounded-xl hover:bg-blue-50 active:scale-90 transition-all duration-150 cursor-pointer"
                        title="Publish immediately"
                      >
                        <Send className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDeletePost(post.id)}
                      className="p-2 text-slate-400 hover:text-rose-600 rounded-xl hover:bg-rose-50 active:scale-90 transition-all duration-150 cursor-pointer"
                      title="Delete post"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
              {filteredPosts.length === 0 && (
                <div className="py-12 text-center text-slate-400 text-xs">
                  No scheduled posts found for this filter.
                </div>
              )}
            </div>
  );
}
