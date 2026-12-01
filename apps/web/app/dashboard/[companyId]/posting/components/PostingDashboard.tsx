"use client";

import { useState, useEffect, useMemo } from "react";
import { ChevronLeft, ChevronRight, AlertTriangle, Loader2 } from "lucide-react";
import { toast } from "@/lib/toast";
import PostComposerModal from "./PostComposerModal";
import {
  ScheduledPost,
  PostingDashboardProps,
  DAYS_OF_WEEK,
  ViewMode,
  MediaTypeFilter,
  CalendarGridDay,
  PostingHeaderToolbar,
  PostingStatsCards,
  PostingFilterToolbar,
  MonthCalendarView,
  WeekBoardView,
  PostsListView,
  DayAgendaSidebar,
} from "./posting-dashboard";

export type { ScheduledPost, PostingDashboardProps };

export default function PostingDashboard({
  initialAccountId,
  accounts,
}: PostingDashboardProps) {
  const [selectedAccountId, setSelectedAccountId] = useState(initialAccountId);
  const [posts, setPosts] = useState<ScheduledPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<"month" | "board" | "list">("month");
  const [currentMonthDate, setCurrentMonthDate] = useState(() => new Date());
  const [selectedDate, setSelectedDate] = useState(() => new Date());
  const [filterType, setFilterType] = useState<string>("ALL");
  const [isComposerOpen, setIsComposerOpen] = useState(false);
  const [composerDate, setComposerDate] = useState<Date | null>(null);
  const [draggedPostId, setDraggedPostId] = useState<string | null>(null);
  const [postToDeleteId, setPostToDeleteId] = useState<string | null>(null);
  const [isDeletingPost, setIsDeletingPost] = useState(false);

  const activeAccount = useMemo(() => {
    return accounts.find((a) => a.id === selectedAccountId) || accounts[0];
  }, [accounts, selectedAccountId]);

  // Load scheduled posts from API
  const fetchPosts = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/instagram/posts?accountId=${selectedAccountId}`);
      if (res.ok) {
        const data = await res.json();
        setPosts(Array.isArray(data.posts) ? data.posts : []);
      }
    } catch (err) {
      console.error("Failed to load posts:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedAccountId) {
      fetchPosts();
    }
  }, [selectedAccountId]);

  // Filtered posts
  const filteredPosts = useMemo(() => {
    if (filterType === "ALL") return posts;
    return posts.filter((p) => p.mediaType === filterType);
  }, [posts, filterType]);

  // KPI Metrics
  const kpis = useMemo(() => {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const todayEnd = todayStart + 86400000;

    const nextWeekEnd = todayStart + 7 * 86400000;

    const todayCount = posts.filter((p) => {
      const t = new Date(p.scheduledAt).getTime();
      return t >= todayStart && t < todayEnd && p.status === "SCHEDULED";
    }).length;

    const weekCount = posts.filter((p) => {
      const t = new Date(p.scheduledAt).getTime();
      return t >= todayStart && t < nextWeekEnd && p.status === "SCHEDULED";
    }).length;

    const publishedCount = posts.filter((p) => p.status === "PUBLISHED").length;
    const alertCount = posts.filter((p) => p.status === "FAILED").length;

    return { todayCount, weekCount, publishedCount, alertCount };
  }, [posts]);

  // Selected date posts (for the right Agenda drawer)
  const selectedDayPosts = useMemo(() => {
    const selStart = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate()).getTime();
    const selEnd = selStart + 86400000;

    return filteredPosts.filter((p) => {
      const t = new Date(p.scheduledAt).getTime();
      return t >= selStart && t < selEnd;
    });
  }, [filteredPosts, selectedDate]);

  // Calendar Grid builder (Month View)
  const monthCalendarGrid = useMemo(() => {
    const year = currentMonthDate.getFullYear();
    const month = currentMonthDate.getMonth();

    const firstDayIndex = (new Date(year, month, 1).getDay() + 6) % 7; // Monday = 0
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const prevMonthDays = new Date(year, month, 0).getDate();

    const days: Array<{ date: Date; isCurrentMonth: boolean }> = [];

    // Prev month padding
    for (let i = firstDayIndex - 1; i >= 0; i--) {
      days.push({
        date: new Date(year, month - 1, prevMonthDays - i),
        isCurrentMonth: false,
      });
    }

    // Current month days
    for (let i = 1; i <= daysInMonth; i++) {
      days.push({
        date: new Date(year, month, i),
        isCurrentMonth: true,
      });
    }

    // Next month padding to fill out 35 or 42 cells
    const remaining = (7 - (days.length % 7)) % 7;
    for (let i = 1; i <= remaining; i++) {
      days.push({
        date: new Date(year, month + 1, i),
        isCurrentMonth: false,
      });
    }

    return days;
  }, [currentMonthDate]);

  // 7-Day Board Columns builder (Week View)
  const weekBoardDays = useMemo(() => {
    const curr = new Date(selectedDate);
    const dayOfWeek = (curr.getDay() + 6) % 7; // Mon = 0
    const monday = new Date(curr);
    monday.setDate(curr.getDate() - dayOfWeek);

    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      return d;
    });
  }, [selectedDate]);

  // Reschedule via Drag & Drop
  const handleDropOnDate = async (targetDate: Date) => {
    if (!draggedPostId) return;

    const post = posts.find((p) => p.id === draggedPostId);
    if (!post) return;

    const currentScheduled = new Date(post.scheduledAt);
    const newScheduled = new Date(targetDate);
    newScheduled.setHours(currentScheduled.getHours(), currentScheduled.getMinutes(), 0, 0);

    // Optimistic UI update
    setPosts((prev) =>
      prev.map((p) => (p.id === draggedPostId ? { ...p, scheduledAt: newScheduled.toISOString() } : p))
    );
    setDraggedPostId(null);

    try {
      await fetch(`/api/instagram/posts/${post.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scheduledAt: newScheduled.toISOString() }),
      });
    } catch {
      fetchPosts();
    }
  };

  const handleDeletePost = (id: string) => {
    setPostToDeleteId(id);
  };

  const handleConfirmDeletePost = async () => {
    if (!postToDeleteId) return;
    setIsDeletingPost(true);
    const id = postToDeleteId;
    setPosts((prev) => prev.filter((p) => p.id !== id));
    try {
      const res = await fetch(`/api/instagram/posts/${id}`, { method: "DELETE" });
      if (res.ok) {
        toast.success("Post deleted", "The scheduled post was successfully cancelled.");
      } else {
        toast.error("Failed to delete post", "The server returned an error.");
        fetchPosts();
      }
    } catch (err: any) {
      toast.error("Failed to delete post", err?.message || "Please check your network and try again.");
      fetchPosts();
    } finally {
      setIsDeletingPost(false);
      setPostToDeleteId(null);
    }
  };

  const handlePublishNow = async (id: string) => {
    try {
      setPosts((prev) =>
        prev.map((p) => (p.id === id ? { ...p, status: "PROCESSING" } : p))
      );
      await fetch(`/api/instagram/posts/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scheduledAt: new Date().toISOString() }),
      });
      fetchPosts();
    } catch {
      fetchPosts();
    }
  };

  return (
    <div className="space-y-6 max-w-[1700px] mx-auto">
      {/* 1. Header Toolbar */}
      <PostingHeaderToolbar
        activeAccount={activeAccount}
        accounts={accounts}
        selectedAccountId={selectedAccountId}
        setSelectedAccountId={setSelectedAccountId}
        fetchPosts={fetchPosts}
        loading={loading}
        onOpenComposer={() => {
          setComposerDate(selectedDate);
          setIsComposerOpen(true);
        }}
      />

      {/* 2. Top KPI Cards */}
      <PostingStatsCards kpis={kpis} />

      {/* 3. Filter Toolbar & View Mode Switcher */}
      <PostingFilterToolbar
        filterType={filterType}
        setFilterType={setFilterType}
        viewMode={viewMode}
        setViewMode={setViewMode}
      />

      {/* 4. Main 2-Column Responsive Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Calendar or Board Canvas (8 cols on desktop) */}
        <div className="lg:col-span-8 bg-white/85 backdrop-blur-xl rounded-[26px] border border-slate-200/70 p-5 sm:p-6 shadow-[0_1px_0_rgba(255,255,255,0.9)_inset,0_24px_48px_-30px_rgba(15,23,42,0.07)]">
          {/* Navigation Controls */}
          <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <h2 className="text-xl font-extrabold text-slate-900 tracking-tight font-display">
                {viewMode === "month"
                  ? currentMonthDate.toLocaleDateString("en-US", { month: "long", year: "numeric" })
                  : `Week of ${weekBoardDays[0].toLocaleDateString("en-US", { month: "short", day: "numeric" })} - ${weekBoardDays[6].toLocaleDateString("en-US", { month: "short", day: "numeric" })}`}
              </h2>
              <button
                type="button"
                onClick={() => {
                  const now = new Date();
                  setCurrentMonthDate(now);
                  setSelectedDate(now);
                }}
                className="px-3 py-1 text-xs font-bold rounded-full border border-slate-200/80 bg-white hover:bg-slate-50 hover:border-slate-300 text-slate-700 shadow-2xs active:scale-95 transition-all duration-150 ease-[cubic-bezier(0.2,0.8,0.2,1)] cursor-pointer"
              >
                Today
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  if (viewMode === "month") {
                    setCurrentMonthDate(new Date(currentMonthDate.getFullYear(), currentMonthDate.getMonth() - 1, 1));
                  } else {
                    const prev = new Date(selectedDate);
                    prev.setDate(prev.getDate() - 7);
                    setSelectedDate(prev);
                  }
                }}
                className="w-8 h-8 rounded-full border border-slate-200/80 bg-white hover:bg-slate-50 hover:border-slate-300 active:scale-90 transition-all duration-150 ease-[cubic-bezier(0.2,0.8,0.2,1)] flex items-center justify-center text-slate-600 shadow-2xs cursor-pointer"
                aria-label="Previous period"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  if (viewMode === "month") {
                    setCurrentMonthDate(new Date(currentMonthDate.getFullYear(), currentMonthDate.getMonth() + 1, 1));
                  } else {
                    const next = new Date(selectedDate);
                    next.setDate(next.getDate() + 7);
                    setSelectedDate(next);
                  }
                }}
                className="w-8 h-8 rounded-full border border-slate-200/80 bg-white hover:bg-slate-50 hover:border-slate-300 active:scale-90 transition-all duration-150 ease-[cubic-bezier(0.2,0.8,0.2,1)] flex items-center justify-center text-slate-600 shadow-2xs cursor-pointer"
                aria-label="Next period"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {viewMode === "month" && (
            <MonthCalendarView
              monthCalendarGrid={monthCalendarGrid}
              selectedDate={selectedDate}
              setSelectedDate={setSelectedDate}
              filteredPosts={filteredPosts}
              handleDropOnDate={handleDropOnDate}
              setDraggedPostId={setDraggedPostId}
              onOpenComposerForDate={(date) => {
                setSelectedDate(date);
                setComposerDate(date);
                setIsComposerOpen(true);
              }}
            />
          )}

          {viewMode === "board" && (
            <WeekBoardView
              weekBoardDays={weekBoardDays}
              filteredPosts={filteredPosts}
              selectedDate={selectedDate}
              setSelectedDate={setSelectedDate}
              handleDropOnDate={handleDropOnDate}
              setDraggedPostId={setDraggedPostId}
            />
          )}

          {viewMode === "list" && (
            <PostsListView
              filteredPosts={filteredPosts}
              handlePublishNow={handlePublishNow}
              handleDeletePost={handleDeletePost}
            />
          )}
        </div>

        {/* RIGHT COLUMN: Day Agenda / Selected Day Inspector */}
        <DayAgendaSidebar
          selectedDate={selectedDate}
          selectedDayPosts={selectedDayPosts}
          handlePublishNow={handlePublishNow}
          handleDeletePost={handleDeletePost}
          onOpenComposer={() => {
            setComposerDate(selectedDate);
            setIsComposerOpen(true);
          }}
        />
      </div>

      {/* 5. Post Composer Modal */}
      <PostComposerModal
        isOpen={isComposerOpen}
        onClose={() => setIsComposerOpen(false)}
        accountId={selectedAccountId}
        accountUsername={activeAccount?.username || "your_account"}
        accountAvatar={activeAccount?.profilePictureUrl}
        initialDate={composerDate}
        onPostCreated={fetchPosts}
      />

      {postToDeleteId && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-200"
          onClick={() => {
            if (!isDeletingPost) setPostToDeleteId(null);
          }}
        >
          <div
            className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200 p-6 space-y-4 animate-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center text-red-600 shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-base font-bold text-slate-900">
                  Delete Scheduled Post?
                </h3>
                <p className="text-sm text-slate-600 mt-1">
                  Are you sure you want to cancel and delete this scheduled post? This action cannot be undone.
                </p>
                <p className="text-xs text-slate-500 mt-2 font-medium">
                  This post will not be published to Instagram.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
              <button
                type="button"
                disabled={isDeletingPost}
                onClick={() => setPostToDeleteId(null)}
                className="px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 rounded-xl transition-colors disabled:opacity-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeletingPost}
                onClick={handleConfirmDeletePost}
                className="px-4 py-2 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 rounded-xl shadow-md shadow-red-200 transition-all flex items-center gap-2 disabled:opacity-50 cursor-pointer"
              >
                {isDeletingPost ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Post</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
