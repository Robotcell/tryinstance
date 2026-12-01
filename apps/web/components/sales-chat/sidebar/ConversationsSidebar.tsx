"use client";

import { useState } from 'react';
import {
  Loader2,
  RefreshCw,
  Search,
  SlidersHorizontal,
  Layers,
  Tag,
  Sparkles,
  Instagram,
  ChevronRight,
  User,
  CheckCircle,
  Clock,
  Archive,
  CheckSquare,
  Square,
  Users,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { SalesConversation } from '@/lib/types/sales-chat';
import { formatMessageTime } from '../helpers';
import { CircularProgress } from '../CircularProgress';

interface ConversationsSidebarProps {
  conversations: SalesConversation[];
  totalCount?: number | null;
  loadingList?: boolean;
  onRefreshConversations?: (silent?: boolean) => Promise<void> | void;
  searchQuery?: string;
  onSearchQueryChange?: (query: string) => void;
  hasMore?: boolean;
  loadingMore?: boolean;
  onLoadMore?: () => void;
  filter?: 'all' | 'qualified' | 'unqualified';
  onFilterChange?: (filter: 'all' | 'qualified' | 'unqualified') => void;
  custody?: 'all' | 'ai' | 'human';
  onCustodyChange?: (custody: 'all' | 'ai' | 'human') => void;
  selectedStage?: string;
  onStageChange?: (stage: string) => void;
  selectedTag?: string;
  onTagChange?: (tag: string) => void;
  sortBy?: 'latest' | 'followup_due' | 'oldest';
  onSortByChange?: (sortBy: 'latest' | 'followup_due' | 'oldest') => void;
  assignee?: string;
  onAssigneeChange?: (assignee: string) => void;
  showArchived?: boolean;
  onShowArchivedChange?: (archived: boolean) => void;
  teamMembers?: Array<{ id: string; name: string | null; email: string; role: string }>;
  userRole?: string;
  isViewer?: boolean;
  onBulkManageConversations?: (
    conversationIds: string[],
    action: 'assign' | 'archive' | 'unarchive',
    assignedToUserId?: string | null,
    assignedToUserIds?: string[],
  ) => Promise<void>;
  selectedConversation: SalesConversation | null;
  handleSelectConversation: (conv: SalesConversation) => void;
  handleSyncAllMeta: () => Promise<void>;
  isSyncingAllMeta: boolean;
  pipelineConfig: any;
  readConversationIds: Set<string>;
  loadMoreSentinelRef: React.RefObject<HTMLDivElement | null>;
  showConversationList: boolean;
  realtimeStatus?: 'connected' | 'connecting' | 'disconnected';
}

export function ConversationsSidebar({
  conversations,
  totalCount,
  loadingList,
  onRefreshConversations,
  searchQuery,
  onSearchQueryChange,
  hasMore,
  loadingMore,
  onLoadMore,
  filter,
  onFilterChange,
  custody,
  onCustodyChange,
  selectedStage,
  onStageChange,
  selectedTag,
  onTagChange,
  sortBy,
  onSortByChange,
  assignee = 'all',
  onAssigneeChange,
  showArchived = false,
  onShowArchivedChange,
  teamMembers = [],
  userRole,
  isViewer = false,
  onBulkManageConversations,
  selectedConversation,
  handleSelectConversation,
  handleSyncAllMeta,
  isSyncingAllMeta,
  pipelineConfig,
  readConversationIds,
  loadMoreSentinelRef,
  showConversationList,
  realtimeStatus = 'connecting',
}: ConversationsSidebarProps) {
  const [selectMode, setSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set());
  const [bulkAssigneeIds, setBulkAssigneeIds] = useState<string[]>([]);
  const [showBulkAssigneeMenu, setShowBulkAssigneeMenu] = useState(false);
  const [isBulkRunning, setIsBulkRunning] = useState(false);

  const isAdminOrOwner = userRole === 'OWNER' || userRole === 'ADMIN';

  const toggleBulkAssigneeId = (id: string) => {
    setBulkAssigneeIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const toggleSelectId = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleBulkAction = async (action: 'assign' | 'archive' | 'unarchive') => {
    if (!onBulkManageConversations || selectedIds.size === 0) return;
    setIsBulkRunning(true);
    try {
      const ids = Array.from(selectedIds);
      if (action === 'assign') {
        if (bulkAssigneeIds.length > 0) {
          await onBulkManageConversations(ids, 'assign', undefined, bulkAssigneeIds);
        } else {
          await onBulkManageConversations(ids, 'assign', null);
        }
      } else {
        await onBulkManageConversations(ids, action);
      }
      setSelectedIds(new Set());
      setShowBulkAssigneeMenu(false);
      setSelectMode(false);
    } finally {
      setIsBulkRunning(false);
    }
  };

  return (
    // 1. LEFT SIDEBAR: Conversations List
    <div
      className={cn(
          "w-full md:w-72 lg:w-80 border-r border-slate-100 flex flex-col bg-slate-50/50 min-h-0",
          !showConversationList && "hidden md:flex"
        )}
      >
        <div className="px-4 py-3 border-b border-slate-200 bg-white/60 backdrop-blur-sm shrink-0">
          <div className="flex items-center justify-between mb-0.5">
            <h2 className="text-sm font-semibold text-slate-900 tracking-tight">Messages</h2>
            <div className="flex items-center gap-1.5">
              {realtimeStatus === 'connected' ? (
                <span
                  className="flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-semibold border border-emerald-200"
                  title="Real-time sub-second sync active"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Live
                </span>
              ) : realtimeStatus === 'connecting' ? (
                <span
                  className="flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-amber-50 text-amber-700 text-[10px] font-semibold border border-amber-200"
                  title="Connecting to real-time live sync..."
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping" />
                  Connecting
                </span>
              ) : null}
              {loadingList && (
                <Loader2 size={13} className="animate-spin text-blue-600" />
              )}
              <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-600 text-xs font-semibold border border-blue-100">
                {totalCount ?? conversations.length}
              </span>
              <button
                type="button"
                onClick={() => onShowArchivedChange?.(!showArchived)}
                className={cn(
                  "flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium border transition-colors cursor-pointer",
                  showArchived
                    ? "bg-amber-50 text-amber-700 border-amber-200 font-semibold"
                    : "bg-white text-slate-600 hover:text-slate-900 border-slate-200 hover:bg-slate-50"
                )}
                title={showArchived ? "Back to Open Inbox" : "View Archived Conversations"}
              >
                <Archive size={11} />
                <span className="hidden sm:inline">{showArchived ? "Archived" : "Archive"}</span>
              </button>
              {!isViewer && onBulkManageConversations && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectMode((v) => !v);
                    setSelectedIds(new Set());
                  }}
                  className={cn(
                    "flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium border transition-colors cursor-pointer",
                    selectMode
                      ? "bg-blue-50 text-blue-700 border-blue-200 font-semibold"
                      : "bg-white text-slate-600 hover:text-slate-900 border-slate-200 hover:bg-slate-50"
                  )}
                  title="Select multiple conversations for bulk actions"
                >
                  <CheckSquare size={11} />
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  if (onRefreshConversations) onRefreshConversations();
                  handleSyncAllMeta();
                }}
                disabled={isSyncingAllMeta}
                className="flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium text-slate-600 hover:text-blue-600 hover:bg-blue-50 border border-slate-200 hover:border-blue-200 transition-colors cursor-pointer disabled:opacity-50"
                title="Refresh and sync conversations from Meta Instagram"
              >
                <RefreshCw size={11} className={cn(isSyncingAllMeta && "animate-spin text-blue-600")} />
                <span>{isSyncingAllMeta ? "Syncing..." : "Sync"}</span>
              </button>
            </div>
          </div>
          <p className="text-xs text-slate-500 mb-2.5">Live leads & sales inbox</p>

          {onSearchQueryChange && (
            <div className="relative mb-2.5">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchQueryChange(e.target.value)}
                placeholder="Search by name, @username..."
                className="w-full pl-8 pr-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 placeholder:text-slate-400"
                aria-label="Search conversations"
              />
            </div>
          )}

          {/* Feature 1: Left Column Filter Matrix */}
          <div className="space-y-1.5">
            {/* Custody Tabs */}
            <div className="flex items-center gap-1 p-0.5 bg-slate-100/90 rounded-lg text-xs font-medium border border-slate-200/60">
              <button
                type="button"
                onClick={() => onCustodyChange ? onCustodyChange('all') : onFilterChange?.('all')}
                className={cn(
                  "flex-1 py-1 px-1.5 rounded-md transition-all text-center font-medium cursor-pointer text-[11px]",
                  (custody === 'all' || (!custody && filter === 'all'))
                    ? "bg-white text-blue-700 shadow-2xs border border-slate-200/80 font-bold"
                    : "text-slate-600 hover:text-slate-900"
                )}
              >
                All
              </button>
              <button
                type="button"
                onClick={() => onCustodyChange ? onCustodyChange('ai') : onFilterChange?.('qualified')}
                className={cn(
                  "flex-1 py-1 px-1.5 rounded-md transition-all text-center cursor-pointer text-[11px] flex items-center justify-center gap-1",
                  (custody === 'ai' || (!custody && filter === 'qualified'))
                    ? "bg-white text-violet-700 shadow-2xs border border-slate-200/80 font-bold"
                    : "text-slate-600 hover:text-slate-900"
                )}
              >
                <Sparkles size={10} className="text-violet-500" />
                AI Active
              </button>
              <button
                type="button"
                onClick={() => onCustodyChange ? onCustodyChange('human') : onFilterChange?.('unqualified')}
                className={cn(
                  "flex-1 py-1 px-1.5 rounded-md transition-all text-center cursor-pointer text-[11px] flex items-center justify-center gap-1",
                  (custody === 'human' || (!custody && filter === 'unqualified'))
                    ? "bg-white text-blue-700 shadow-2xs border border-slate-200/80 font-bold"
                    : "text-slate-600 hover:text-slate-900"
                )}
              >
                <User size={10} className="text-blue-500" />
                Human
              </button>
            </div>

            {/* Assignment Filter Row */}
            {onAssigneeChange && (
              <div className="flex items-center gap-1">
                <div className="flex flex-1 items-center gap-0.5 p-0.5 bg-slate-100/90 rounded-lg border border-slate-200/60 text-[10.5px]">
                  {[
                    { id: 'all', label: 'All' },
                    { id: 'me', label: 'Mine' },
                    { id: 'unassigned', label: 'Unassigned' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onAssigneeChange(opt.id)}
                      className={cn(
                        "flex-1 py-0.5 px-1.5 rounded-md transition-all cursor-pointer truncate",
                        assignee === opt.id
                          ? "bg-white text-slate-900 font-bold shadow-2xs border border-slate-200/80"
                          : "text-slate-600 hover:text-slate-900 font-medium"
                      )}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
                {isAdminOrOwner && teamMembers.length > 0 && (
                  <select
                    value={['all', 'me', 'unassigned'].includes(assignee) ? '' : assignee}
                    onChange={(e) => onAssigneeChange(e.target.value || 'all')}
                    className="max-w-[92px] px-1.5 py-1 text-[10px] font-medium bg-white border border-slate-200 rounded-md text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-500 truncate cursor-pointer"
                    title="Filter by teammate"
                  >
                    <option value="">Rep...</option>
                    {teamMembers.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name || m.email}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            )}

            {/* Dropdown Filters Row */}
            <div className="grid grid-cols-3 gap-1">
              <select
                value={selectedStage || ''}
                onChange={(e) => onStageChange?.(e.target.value)}
                className="w-full px-1 py-1 text-[10px] font-medium bg-white border border-slate-200 rounded-md text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-500 truncate cursor-pointer"
                title="Filter by CRM Stage"
              >
                <option value="">Stage: All</option>
                {[...pipelineConfig.customStatuses, 'Closed Won', 'Follow-up Due'].map((st) => (
                  <option key={st} value={st}>{st}</option>
                ))}
              </select>

              <select
                value={selectedTag || ''}
                onChange={(e) => onTagChange?.(e.target.value)}
                className="w-full px-1 py-1 text-[10px] font-medium bg-white border border-slate-200 rounded-md text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-500 truncate cursor-pointer"
                title="Filter by Tag"
              >
                <option value="">Tag: All</option>
                {pipelineConfig.customTags.map((tg) => (
                  <option key={tg} value={tg}>{tg}</option>
                ))}
              </select>

              <select
                value={sortBy || 'latest'}
                onChange={(e) => onSortByChange?.(e.target.value as any)}
                className="w-full px-1 py-1 text-[10px] font-medium bg-white border border-slate-200 rounded-md text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-500 truncate cursor-pointer"
                title="Sort Conversations"
              >
                <option value="latest">Sort: Recent</option>
                <option value="followup_due">Sort: Follow-up</option>
                <option value="oldest">Sort: Oldest</option>
              </select>
            </div>
          </div>
        </div>

        {loadingList && (
          <div className="h-0.5 w-full bg-blue-100 overflow-hidden shrink-0">
            <div className="h-full bg-blue-600 animate-pulse w-full"></div>
          </div>
        )}
        <div className="flex-1 overflow-y-auto custom-scrollbar min-h-0">
          {conversations.map((conversation) => {
            const rawLastMessage = (conversation as any).lastMessage?.content ||
              (conversation as any).conversationContext?.previousMessages?.[
              (conversation as any).conversationContext.previousMessages.length - 1
              ] || "";
            const isOutbound = (conversation as any).lastMessage?.direction === 'OUTBOUND';
            const displayLastMessage = rawLastMessage
              ? `${isOutbound ? 'You: ' : ''}${rawLastMessage}`
              : "No messages yet";
            const isSelected = selectedConversation?.id === conversation.id;
            const messageTime = formatMessageTime((conversation as any).lastMessageAt || (conversation as any).lastMessage?.sentAt || conversation.updatedAt);
            const isUnread = !readConversationIds.has(conversation.id) && Boolean(
              conversation.isUnread || (conversation.unreadCount && conversation.unreadCount > 0),
            );

            const isChecked = selectedIds.has(conversation.id);
            const assigneeLabel = conversation.assignedTo?.name || conversation.assignedTo?.email;

            return (
              <button
                key={conversation.id}
                onClick={() => {
                  if (selectMode) {
                    toggleSelectId(conversation.id);
                  } else {
                    handleSelectConversation(conversation);
                  }
                }}
                className={cn(
                  "w-full px-3 py-2.5 border-b border-slate-100 text-left transition-all duration-200 group relative cursor-pointer",
                  isChecked
                    ? "bg-blue-50/80 border-l-4 border-l-blue-600"
                    : isSelected
                      ? "bg-blue-50/70 text-blue-900 shadow-2xs border-l-4 border-l-blue-600 ring-1 ring-blue-100 z-10"
                      : "hover:bg-white/80 text-slate-600 hover:text-slate-900 border-l-4 border-l-transparent"
                )}
              >
                <div className="flex items-start gap-2.5">
                  {selectMode && (
                    <span className="mt-2 shrink-0 text-blue-600">
                      {isChecked ? <CheckSquare size={15} /> : <Square size={15} className="text-slate-400" />}
                    </span>
                  )}
                  <div className="relative shrink-0">
                    <div className={cn(
                      "w-9 h-9 rounded-full flex items-center justify-center overflow-hidden border shadow-2xs",
                      isSelected ? "border-blue-300 ring-2 ring-blue-100 bg-white" : "border-slate-200 bg-slate-100"
                    )}>
                      {conversation.profilePictureUrl ? (
                        <img
                          src={conversation.profilePictureUrl}
                          alt={conversation.username}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <User className={cn("w-4 h-4", isSelected ? "text-blue-600" : "text-slate-400")} />
                      )}
                    </div>
                    {isUnread && (
                      <span
                        className="absolute -top-0.5 -right-0.5 z-10 flex h-2.5 w-2.5"
                        title="Unread messages"
                      >
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500 ring-2 ring-white" />
                      </span>
                    )}
                    {conversation.isQualified && (
                      <div className="absolute -bottom-0.5 -right-0.5 bg-white rounded-full p-0.5 shadow-2xs">
                        <CheckCircle size={12} className="text-emerald-500 fill-emerald-50" />
                      </div>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-0.5">
                      <div className="min-w-0 flex items-baseline gap-1.5">
                        <p className={cn("text-sm font-semibold truncate", isSelected ? "text-blue-700" : "text-slate-800")}>
                          @{conversation.username}
                        </p>
                        {(conversation as any).fullName && (
                          <span className="text-[11px] text-slate-400 truncate hidden sm:inline">
                            {(conversation as any).fullName}
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-slate-400 font-mono shrink-0 ml-1">
                        {messageTime}
                      </span>
                    </div>

                    <p className="text-xs text-slate-500 truncate mb-1.5 leading-snug">
                      {displayLastMessage}
                    </p>

                    <div className="flex items-center gap-1.5 flex-wrap">
                      {/* Deal Value badge */}
                      {Boolean((conversation as any).dealValue || (conversation as any).engagementSummary?.dealValue) && (
                        <span className="flex items-center gap-0.5 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded-full border border-emerald-200">
                          💰 ${(conversation as any).dealValue || (conversation as any).engagementSummary?.dealValue}
                        </span>
                      )}
                      {/* Urgency: Hot Deal */}
                      {(conversation.qualificationScore >= 80 || conversation.isQualified || (conversation as any).status === 'Closed Won') && (
                        <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded-full border border-amber-200">
                          🔥 Hot Deal
                        </span>
                      )}
                      {/* Urgency: VIP Intent */}
                      {Boolean(
                        conversation.tags?.some((t) => t.toLowerCase().includes('vip')) ||
                        (conversation as any).vipIntent ||
                        (conversation as any).conversationContext?.vipIntent
                      ) && (
                          <span className="flex items-center gap-0.5 text-[10px] font-bold text-amber-800 bg-amber-100/80 px-1.5 py-0.5 rounded-full border border-amber-300">
                            👑 VIP Lead
                          </span>
                        )}
                      {/* Exit Intent / Unsubscribe */}
                      {Boolean(
                        conversation.tags?.some((t) => t.toLowerCase().includes('unsub')) ||
                        (conversation as any).exitIntent ||
                        (conversation as any).conversationContext?.exitIntent
                      ) && (
                          <span className="text-[10px] font-bold text-rose-800 bg-rose-100/80 px-1.5 py-0.5 rounded-full border border-rose-300">
                            🚫 Unsubscribed
                          </span>
                        )}
                      {/* Scheduled Follow-Up Due */}
                      {Boolean((conversation as any).pendingFollowUpsCount && (conversation as any).pendingFollowUpsCount > 0) && (
                        <span className="flex items-center gap-1 text-[10px] font-bold text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded-full border border-indigo-200">
                          <Clock size={9} className="text-indigo-600" /> {(conversation as any).pendingFollowUpsCount} Follow-up
                        </span>
                      )}
                      {/* Human Takeover vs AI */}
                      {!conversation.isAiActive ? (
                        <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded-full border border-blue-200">
                          👤 Human Takeover
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-[10px] font-bold text-violet-700 bg-violet-50 px-1.5 py-0.5 rounded-full border border-violet-200">
                          <Sparkles size={9} className="text-violet-600" /> AI
                        </span>
                      )}
                      {conversation.qualificationScore > 0 && (
                        <span className={cn(
                          "text-[10px] font-bold px-1.5 py-0.5 rounded-full border font-mono",
                          conversation.qualificationScore >= 80 ? "bg-emerald-50 text-emerald-700 border-emerald-200" :
                            conversation.qualificationScore >= 50 ? "bg-amber-50 text-amber-700 border-amber-200" :
                              "bg-slate-50 text-slate-600 border-slate-200"
                        )}>
                          {conversation.qualificationScore}% Match
                        </span>
                      )}
                      {!(conversation.isQualified) && (conversation as any).status && (
                        <span className="text-[10px] text-slate-500 bg-slate-50 border border-slate-200 px-1.5 py-0.5 rounded-full">
                          {(conversation as any).status}
                        </span>
                      )}
                      {assigneeLabel && (
                        <span
                          className="inline-flex items-center gap-1 text-[10px] font-medium text-slate-700 bg-white border border-slate-200 px-1.5 py-0.5 rounded-full truncate max-w-[110px]"
                          title={`Assigned to ${assigneeLabel}`}
                        >
                          <Users size={9} className="text-blue-600 shrink-0" />
                          <span className="truncate">{assigneeLabel}</span>
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
          {conversations.length === 0 && (
            <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
              {loadingList ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin text-blue-600 mb-2" />
                  <p className="text-xs font-medium text-slate-500">Loading leads...</p>
                </>
              ) : (
                <p className="text-xs text-slate-400">No conversations found</p>
              )}
            </div>
          )}
          {hasMore && (
            <div
              ref={loadMoreSentinelRef}
              className="flex justify-center py-4 px-3"
            >
              {loadingMore ? (
                <div className="animate-spin rounded-full h-5 w-5 border-2 border-slate-200 border-t-blue-600" />
              ) : (
                <button
                  type="button"
                  onClick={onLoadMore}
                  className="text-xs font-bold text-blue-600 hover:text-blue-700 cursor-pointer"
                >
                  Load more conversations
                </button>
              )}
            </div>
          )}
        </div>

        {/* White-BG Floating Bulk Action Bar */}
        {selectMode && !isViewer && (
          <div className="p-2.5 border-t border-slate-200 bg-white shadow-lg shrink-0 space-y-2">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-semibold text-slate-800">
                {selectedIds.size} selected
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedIds(new Set(conversations.map((c) => c.id)))}
                  className="text-blue-600 hover:underline font-medium cursor-pointer"
                >
                  Select all visible
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedIds(new Set());
                    setSelectMode(false);
                  }}
                  className="text-slate-400 hover:text-slate-700 cursor-pointer"
                  title="Exit select mode"
                >
                  <X size={13} />
                </button>
              </div>
            </div>
            {selectedIds.size > 0 && (
              <div className="relative flex items-center gap-1.5">
                {isAdminOrOwner && (
                  <div className="relative flex-1 min-w-0">
                    <button
                      type="button"
                      onClick={() => setShowBulkAssigneeMenu((v) => !v)}
                      className="w-full px-2 py-1 text-[11px] bg-white border border-slate-200 rounded-lg text-slate-700 hover:bg-slate-50 text-left truncate cursor-pointer"
                    >
                      {bulkAssigneeIds.length === 0
                        ? 'Unassigned'
                        : bulkAssigneeIds.length === 1
                          ? (teamMembers.find((m) => m.id === bulkAssigneeIds[0])?.name ||
                            teamMembers.find((m) => m.id === bulkAssigneeIds[0])?.email ||
                            '1 rep')
                          : `Round-Robin (${bulkAssigneeIds.length} reps)`}
                    </button>
                    {showBulkAssigneeMenu && (
                      <div className="absolute bottom-full left-0 mb-1.5 w-56 rounded-xl bg-white border border-slate-200 shadow-xl p-1.5 z-50 space-y-0.5 max-h-48 overflow-y-auto">
                        <button
                          type="button"
                          onClick={() => setBulkAssigneeIds([])}
                          className={cn(
                            "w-full text-left px-2 py-1 rounded-md text-[11px] cursor-pointer",
                            bulkAssigneeIds.length === 0
                              ? "bg-slate-100 font-semibold text-slate-900"
                              : "text-slate-600 hover:bg-slate-50"
                          )}
                        >
                          Unassigned (clear all)
                        </button>
                        {teamMembers.map((m) => {
                          const checked = bulkAssigneeIds.includes(m.id);
                          return (
                            <label
                              key={m.id}
                              className="flex items-center justify-between gap-2 px-2 py-1 rounded-md hover:bg-slate-50 cursor-pointer text-[11px] text-slate-700"
                            >
                              <span className="flex items-center gap-1.5 min-w-0">
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={() => toggleBulkAssigneeId(m.id)}
                                  className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                                />
                                <span className="truncate">{m.name || m.email}</span>
                              </span>
                              <span className="text-[9px] uppercase text-slate-400 shrink-0">{m.role}</span>
                            </label>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
                {isAdminOrOwner && (
                  <button
                    type="button"
                    disabled={isBulkRunning}
                    onClick={() => handleBulkAction('assign')}
                    className="px-2.5 py-1 rounded-lg bg-blue-600 text-white text-[11px] font-semibold hover:bg-blue-700 disabled:opacity-50 cursor-pointer shrink-0"
                  >
                    {bulkAssigneeIds.length > 1 ? `Assign (${bulkAssigneeIds.length})` : 'Assign'}
                  </button>
                )}
                <button
                  type="button"
                  disabled={isBulkRunning}
                  onClick={() => handleBulkAction(showArchived ? 'unarchive' : 'archive')}
                  className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-700 text-[11px] font-semibold hover:bg-slate-50 disabled:opacity-50 cursor-pointer shrink-0"
                >
                  {showArchived ? 'Unarchive' : 'Archive'}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
  );
}
