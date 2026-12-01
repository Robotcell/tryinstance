"use client";

import React from "react";
import { Calendar, RefreshCw, Plus } from "lucide-react";
import { PostingDashboardProps } from "./types";

interface PostingHeaderToolbarProps {
  activeAccount?: {
    id: string;
    username: string;
    profilePictureUrl?: string | null;
  };
  accounts: PostingDashboardProps["accounts"];
  selectedAccountId: string;
  setSelectedAccountId: (id: string) => void;
  fetchPosts: () => Promise<void>;
  loading: boolean;
  onOpenComposer: () => void;
}

export function PostingHeaderToolbar({
  activeAccount,
  accounts,
  selectedAccountId,
  setSelectedAccountId,
  fetchPosts,
  loading,
  onOpenComposer,
}: PostingHeaderToolbarProps) {
  return (
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200/80">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-md shadow-blue-500/20 transition-transform duration-200 hover:scale-105">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight font-display">
                Instagram Scheduler
              </h1>
              <p className="text-xs text-slate-500">
                Visual publishing board, automated queues, and real-time previews for{" "}
                <span className="font-semibold text-slate-700">@{activeAccount?.username}</span>
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Account switcher if multiple accounts */}
          {accounts.length > 1 && (
            <select
              value={selectedAccountId}
              onChange={(e) => setSelectedAccountId(e.target.value)}
              className="px-3.5 py-2 rounded-full border border-slate-200 bg-white text-xs font-semibold text-slate-700 shadow-2xs hover:border-slate-300 focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all duration-200"
            >
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>
                  @{a.username}
                </option>
              ))}
            </select>
          )}

          <button
            type="button"
            onClick={fetchPosts}
            className="p-2.5 rounded-full border border-slate-200 bg-white text-slate-600 hover:text-slate-900 hover:bg-slate-50 hover:border-slate-300 active:scale-90 transition-all duration-150 ease-[cubic-bezier(0.2,0.8,0.2,1)] shadow-2xs cursor-pointer"
            title="Refresh schedule"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>

          <button
            type="button"
            onClick={onOpenComposer}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs font-bold rounded-full shadow-sm shadow-blue-500/25 hover:shadow-md hover:shadow-blue-500/35 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.97] transition-all duration-200 ease-[cubic-bezier(0.2,0.8,0.2,1)] cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Schedule Post
          </button>
        </div>
      </div>
  );
}
