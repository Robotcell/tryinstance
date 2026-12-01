"use client";

import { useState, useEffect, useCallback, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import SalesChatInterface from '@/components/sales-chat/SalesChatInterface';
import { useSalesChatRealtime, SalesChatStreamEvent } from '@/lib/hooks/useSalesChatRealtime';
import { logger } from "@/lib/logger";

const SEARCH_DEBOUNCE_MS = 300;

function isConversationEqual(a: any, b: any): boolean {
  if (a === b) return true;
  if (!a || !b) return false;
  if (a.id !== b.id) return false;
  if (a.status !== b.status) return false;
  if (a.isAiActive !== b.isAiActive) return false;
  if (a.assignedToUserId !== b.assignedToUserId) return false;
  if (String(a.archivedAt || '') !== String(b.archivedAt || '')) return false;
  if (a.isQualified !== b.isQualified) return false;
  if (a.qualificationScore !== b.qualificationScore) return false;
  if (a.currentFunnelStage !== b.currentFunnelStage) return false;
  if (a.dealValue !== b.dealValue) return false;
  if (a.teammateNotes !== b.teammateNotes) return false;
  if (a.pendingFollowUpsCount !== b.pendingFollowUpsCount) return false;
  if (a.nextFollowUpAt !== b.nextFollowUpAt) return false;
  if (a.unreadCount !== b.unreadCount) return false;
  if (a.isUnread !== b.isUnread) return false;
  if (String(a.lastMessageAt) !== String(b.lastMessageAt)) return false;
  if (a.lastMessage?.id !== b.lastMessage?.id || a.lastMessage?.content !== b.lastMessage?.content) return false;
  if (a.qualification?.summary !== b.qualification?.summary) return false;
  const aTags = a.tags || [];
  const bTags = b.tags || [];
  if (aTags.length !== bTags.length) return false;
  if (aTags.length > 0 && aTags.some((t: string, idx: number) => t !== bTags[idx])) return false;
  return true;
}

function areConversationsEqual(a: any[], b: any[]): boolean {
  if (a === b) return true;
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (!isConversationEqual(a[i], b[i])) return false;
  }
  return true;
}

interface SalesChatClientProps {
  companyId: string;
  userRole?: string;
}

export default function SalesChatClient({ companyId, userRole }: SalesChatClientProps) {
  const searchParams = useSearchParams();
  const initialConvId = searchParams?.get('conversationId') || undefined;
  const initialPartId = searchParams?.get('participantId') || undefined;

  const [filter, setFilter] = useState<'all' | 'qualified' | 'unqualified'>('all');
  const [custody, setCustody] = useState<'all' | 'ai' | 'human'>('all');
  const [selectedStage, setSelectedStage] = useState<string>('all');
  const [selectedTag, setSelectedTag] = useState<string>('all');
  const [assignee, setAssignee] = useState<string>('all');
  const [showArchived, setShowArchived] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<'latest' | 'followup_due' | 'oldest'>('latest');
  const [conversations, setConversations] = useState<any[]>([]);
  const [totalCount, setTotalCount] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const initialMountRef = useRef(true);
  const [page, setPage] = useState(1);
  const pageRef = useRef(1);
  const [hasMore, setHasMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [searchQuery, setSearchQuery] = useState(initialPartId || '');
  const [debouncedSearch, setDebouncedSearch] = useState(initialPartId || '');

  // Separate search debouncing: update debouncedSearch 300ms after user stops typing
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const loadConversations = useCallback(async (
    nextPage: number,
    append: boolean,
    search?: string,
    activeFilter: 'all' | 'qualified' | 'unqualified' = filter,
    activeCustody: 'all' | 'ai' | 'human' = custody,
    activeStage: string = selectedStage,
    activeTag: string = selectedTag,
    activeSortBy: 'latest' | 'followup_due' | 'oldest' = sortBy,
    silent = false,
    activeAssignee: string = assignee,
    activeArchived: boolean = showArchived,
  ) => {
    if (!silent) {
      append ? setLoadingMore(true) : setLoading(true);
    }
    try {
      const params = new URLSearchParams({
        page: String(nextPage),
        limit: "15",
      });
      if (search?.trim()) params.set('search', search.trim());
      if (activeFilter && activeFilter !== 'all') params.set('filter', activeFilter);
      if (activeCustody && activeCustody !== 'all') params.set('custody', activeCustody);
      if (activeStage && activeStage !== 'all') params.set('stage', activeStage);
      if (activeTag && activeTag !== 'all') params.set('tag', activeTag);
      if (activeSortBy) params.set('sortBy', activeSortBy);
      if (activeAssignee && activeAssignee !== 'all') params.set('assignee', activeAssignee);
      params.set('archived', activeArchived ? 'true' : 'false');

      const response = await fetch(`/api/sales-chat/conversations?${params.toString()}`);
      const data = await response.json();
      const newItems = data.conversations || [];
      setConversations(prev => {
        if (append) {
          const existingIds = new Set(prev.map((c: any) => c.id));
          const uniqueNew = newItems.filter((c: any) => !existingIds.has(c.id));
          return [...prev, ...uniqueNew];
        }
        if (silent && prev.length > newItems.length) {
          // Merge page 1 updates with existing scrolled items without truncating the list
          const newItemIds = new Set(newItems.map((c: any) => c.id));
          const olderItems = prev.filter((c: any) => !newItemIds.has(c.id));
          const merged = [...newItems, ...olderItems];
          return areConversationsEqual(prev, merged) ? prev : merged;
        }
        return areConversationsEqual(prev, newItems) ? prev : newItems;
      });
      if (data.pagination?.total !== undefined) {
        setTotalCount(data.pagination.total);
      }
      if (!silent) {
        pageRef.current = nextPage;
        setPage(nextPage);
        setHasMore(data.pagination?.hasMore ?? false);
      }
    } catch (error) {
      logger.error('Error loading conversations:', error);
    } finally {
      if (!silent) {
        append ? setLoadingMore(false) : setLoading(false);
      }
      initialMountRef.current = false;
    }
  }, [filter, custody, selectedStage, selectedTag, sortBy, assignee, showArchived]);

  const [realtimeEvent, setRealtimeEvent] = useState<SalesChatStreamEvent | null>(null);

  const { status: realtimeStatus } = useSalesChatRealtime({
    enabled: true,
    onEvent: (event) => {
      setRealtimeEvent(event);
      if (event.type === 'NEW_MESSAGE' && event.conversationId) {
        setConversations(prev => {
          const idx = prev.findIndex(c => c.id === event.conversationId);
          if (idx !== -1) {
            const target = prev[idx];
            const updated = {
              ...target,
              lastMessageAt: event.message?.sentAt || new Date().toISOString(),
              lastMessage: event.message || target.lastMessage,
              unreadCount: event.message?.direction === 'INBOUND' ? (target.unreadCount || 0) + 1 : target.unreadCount,
              isUnread: event.message?.direction === 'INBOUND' ? true : target.isUnread,
              ...(event.conversation || {}),
            };
            const rest = prev.filter((_, i) => i !== idx);
            return [updated, ...rest];
          } else {
            // New conversation arrived: refresh page 1
            loadConversations(1, false, debouncedSearch, filter, custody, selectedStage, selectedTag, sortBy, true);
            return prev;
          }
        });
      } else if (event.type === 'CONVERSATION_UPDATED' && event.conversationId) {
        setConversations(prev =>
          prev
            .map(c =>
              c.id === event.conversationId
                ? { ...c, ...(event.patch || {}) }
                : c
            )
            .filter(c => showArchived ? Boolean(c.archivedAt) : !c.archivedAt)
        );
      } else if (event.type === 'BULK_UPDATED' && Array.isArray(event.conversationIds)) {
        const idSet = new Set(event.conversationIds);
        setConversations(prev =>
          prev
            .map(c => (idSet.has(c.id) ? { ...c, ...(event.patch || {}) } : c))
            .filter(c => showArchived ? Boolean(c.archivedAt) : !c.archivedAt)
        );
      }
    },
  });

  // Load conversations whenever debouncedSearch or filters change (instant for filters, debounced for search)
  useEffect(() => {
    loadConversations(1, false, debouncedSearch, filter, custody, selectedStage, selectedTag, sortBy, false, assignee, showArchived);
  }, [debouncedSearch, filter, custody, selectedStage, selectedTag, sortBy, assignee, showArchived, loadConversations]);

  // Periodic background fallback sync (every 15s) for safety alongside sub-second real-time SSE
  useEffect(() => {
    const timer = setInterval(() => {
      loadConversations(1, false, debouncedSearch, filter, custody, selectedStage, selectedTag, sortBy, true, assignee, showArchived);
    }, 15000);

    const handleFocus = () => {
      loadConversations(1, false, debouncedSearch, filter, custody, selectedStage, selectedTag, sortBy, true, assignee, showArchived);
    };
    window.addEventListener('focus', handleFocus);

    return () => {
      clearInterval(timer);
      window.removeEventListener('focus', handleFocus);
    };
  }, [debouncedSearch, filter, custody, selectedStage, selectedTag, sortBy, assignee, showArchived, loadConversations]);

  const handleFilterChange = (newFilter: 'all' | 'qualified' | 'unqualified') => {
    setFilter(newFilter);
  };

  const handleCustodyChange = (newCustody: 'all' | 'ai' | 'human') => {
    setCustody(newCustody);
  };

  const handleStageChange = (newStage: string) => {
    setSelectedStage(newStage);
  };

  const handleTagChange = (newTag: string) => {
    setSelectedTag(newTag);
  };

  const handleSortByChange = (newSortBy: 'latest' | 'followup_due' | 'oldest') => {
    setSortBy(newSortBy);
  };

  const handleLoadMore = () => {
    if (!loadingMore && hasMore) {
      loadConversations(pageRef.current + 1, true, debouncedSearch, filter, custody, selectedStage, selectedTag, sortBy);
    }
  };

  const handleSendMessage = async (
    conversationId: string,
    message: string,
    mediaUrl?: string,
    messageType?: string,
  ) => {
    // Smart takeover auto-pauses AI immediately in local state
    setConversations(prev =>
      prev.map(conv =>
        conv.id === conversationId
          ? { ...conv, isAiActive: false }
          : conv
      )
    );
    try {
      const response = await fetch('/api/sales-chat/send-message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ conversationId, message, mediaUrl, messageType }),
      });
      if (!response.ok) {
        const errData = await response.json().catch(() => null);
        throw new Error(errData?.message || 'Failed to dispatch Instagram message');
      }
    } catch (error) {
      logger.error('Error sending message:', error);
      throw error;
    }
  };

  const handleToggleAI = async (conversationId: string, enabled: boolean) => {
    // Update local state immediately for better UX
    setConversations(prev =>
      prev.map(conv =>
        conv.id === conversationId
          ? { ...conv, isAiActive: enabled }
          : conv
      )
    );

    try {
      const response = await fetch('/api/sales-chat/toggle-ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ conversationId, enabled })
      });

      if (!response.ok) {
        throw new Error('Failed to toggle AI');
      }

      logger.log(`AI ${enabled ? 'enabled' : 'disabled'} for conversation ${conversationId}`);
    } catch (error) {
      logger.error('Error toggling AI:', error);
      // Revert the change if API call fails
      setConversations(prev =>
        prev.map(conv =>
          conv.id === conversationId
            ? { ...conv, isAiActive: !enabled }
            : conv
        )
      );
    }
  };

  if (loading && initialMountRef.current) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="h-full w-full min-w-0 max-w-full p-2 sm:p-3 md:p-4 overflow-hidden flex flex-col min-h-0">
      <SalesChatInterface
        conversations={conversations}
        totalCount={totalCount}
        loadingList={loading}
        onSendMessage={handleSendMessage}
        onToggleAI={handleToggleAI}
        onRefreshConversations={(silent?: boolean) =>
          loadConversations(1, false, debouncedSearch, filter, custody, selectedStage, selectedTag, sortBy, silent ?? false)
        }
        searchQuery={searchQuery}
        onSearchQueryChange={setSearchQuery}
        hasMore={hasMore}
        loadingMore={loadingMore}
        onLoadMore={handleLoadMore}
        initialConversationId={initialConvId}
        initialParticipantId={initialPartId}
        filter={filter}
        onFilterChange={handleFilterChange}
        custody={custody}
        onCustodyChange={handleCustodyChange}
        selectedStage={selectedStage}
        onStageChange={handleStageChange}
        selectedTag={selectedTag}
        onTagChange={handleTagChange}
        assignee={assignee}
        onAssigneeChange={setAssignee}
        showArchived={showArchived}
        onShowArchivedChange={setShowArchived}
        userRole={userRole}
        sortBy={sortBy}
        onSortByChange={handleSortByChange}
        realtimeStatus={realtimeStatus}
        realtimeEvent={realtimeEvent}
      />
    </div>
  );
}

