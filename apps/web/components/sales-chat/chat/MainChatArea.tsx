"use client";

import React from 'react';
import { useParams } from 'next/navigation';
import {
  User,
  XCircle,
  MessageSquare,
  Send,
  Sparkles,
  Layout,
  ChevronLeft,
  Zap,
  RefreshCw,
  Instagram,
  ArrowUpRight,
  ExternalLink,
  Check,
  Plus,
  Trophy,
  Loader2,
  Play,
  Lock,
  CheckCheck,
  Film,
  ShieldCheck,
  AlertTriangle,
  Archive,
  ArchiveRestore,
  UserPlus,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { SalesConversation, SalesMessage } from '@/lib/types/sales-chat';
import { CircularProgress } from '../CircularProgress';
import { formatMessageTime } from '../helpers';

interface MainChatAreaProps {
  selectedConversation: SalesConversation | null;
  realtimeStatus?: 'connected' | 'connecting' | 'disconnected';
  showConversationList: boolean;
  setShowConversationList: (show: boolean) => void;
  showRightSidebar: boolean;
  setShowRightSidebar: React.Dispatch<React.SetStateAction<boolean>>;
  pipelineConfig: any;
  setShowDealModal: (show: boolean) => void;
  onToggleAI: (conversationId: string, enabled: boolean) => Promise<void>;
  isSyncingMeta: boolean;
  handleSyncMeta: () => Promise<void>;
  messagesContainerRef: React.RefObject<HTMLDivElement | null>;
  messagesEndRef: React.RefObject<HTMLDivElement | null>;
  messagesStartRef?: React.RefObject<HTMLDivElement | null>;
  loading: boolean;
  messages: SalesMessage[];
  hasMoreMessages: boolean;
  loadingOlderMessages: boolean;
  suggestedReplies: any[];
  setSuggestedReplies: React.Dispatch<React.SetStateAction<any[]>>;
  loadingSuggestions: boolean;
  handleGetSuggestedReplies: () => Promise<void>;
  isWhisperMode: boolean;
  setIsWhisperMode: (val: boolean) => void;
  whisperDraft: string;
  setWhisperDraft: (val: string) => void;
  isSendingWhisper: boolean;
  handleSendWhisperNote: () => Promise<void>;
  showAssetLauncher: boolean;
  setShowAssetLauncher: (val: boolean) => void;
  activeAssetTab: 'testimonials' | 'payment_links' | 'calendars' | 'docs';
  setActiveAssetTab: (val: 'testimonials' | 'payment_links' | 'calendars' | 'docs') => void;
  masterAssets: { payment_links: any; calendars: any; testimonials: any; docs: any } | any;
  handleSendMessage: (textToSend?: string, mediaUrl?: string, messageType?: string) => Promise<void>;
  showShortcutPopup: boolean;
  setShowShortcutPopup: (val: boolean) => void;
  filteredShortcuts: any[];
  selectedShortcutIndex: number;
  setSelectedShortcutIndex: React.Dispatch<React.SetStateAction<number>>;
  handleSelectShortcut: (shortcut: any) => void;
  newMessage: string;
  setNewMessage: React.Dispatch<React.SetStateAction<string>>;
  handleInputChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  sending: boolean;
  isViewer?: boolean;
  userRole?: string;
  teamMembers?: Array<{ id: string; name: string | null; email: string; role: string }>;
  currentUserId?: string;
  onAssignConversation?: (conversationId: string, assignedToUserId: string | null) => Promise<void>;
  onArchiveConversation?: (conversationId: string, archived: boolean) => Promise<void>;
  children?: React.ReactNode;
}

export function MainChatArea({
  selectedConversation,
  realtimeStatus = 'connecting',
  showConversationList,
  setShowConversationList,
  showRightSidebar,
  setShowRightSidebar,
  pipelineConfig,
  setShowDealModal,
  onToggleAI,
  isSyncingMeta,
  handleSyncMeta,
  messagesContainerRef,
  messagesEndRef,
  messagesStartRef,
  loading,
  messages,
  hasMoreMessages,
  loadingOlderMessages,
  suggestedReplies,
  setSuggestedReplies,
  loadingSuggestions,
  handleGetSuggestedReplies,
  isWhisperMode,
  setIsWhisperMode,
  whisperDraft,
  setWhisperDraft,
  isSendingWhisper,
  handleSendWhisperNote,
  showAssetLauncher,
  setShowAssetLauncher,
  activeAssetTab,
  setActiveAssetTab,
  masterAssets,
  handleSendMessage,
  showShortcutPopup,
  setShowShortcutPopup,
  filteredShortcuts,
  selectedShortcutIndex,
  setSelectedShortcutIndex,
  handleSelectShortcut,
  newMessage,
  setNewMessage,
  handleInputChange,
  sending,
  isViewer = false,
  userRole,
  teamMembers = [],
  currentUserId,
  onAssignConversation,
  onArchiveConversation,
  children,
}: MainChatAreaProps) {
  const [showAssignPopover, setShowAssignPopover] = React.useState(false);
  const params = useParams();
  const companyId = params?.companyId as string | undefined;

  const latestInboundMessage = React.useMemo(() => {
    return messages?.slice().reverse().find((m) => m.direction === 'INBOUND');
  }, [messages]);

  const hoursSinceLastInbound = React.useMemo(() => {
    if (!latestInboundMessage?.sentAt) return null;
    return (Date.now() - new Date(latestInboundMessage.sentAt).getTime()) / (1000 * 60 * 60);
  }, [latestInboundMessage]);

  const isWithin24Hours = hoursSinceLastInbound !== null && hoursSinceLastInbound <= 24;
  const isHumanAgentWindow = hoursSinceLastInbound !== null && hoursSinceLastInbound > 24 && hoursSinceLastInbound <= 168;
  const isWindowExpired = hoursSinceLastInbound !== null && hoursSinceLastInbound > 168;

  return (
    <div
      className={cn(
        "flex-1 flex flex-col bg-slate-50 relative min-w-0 min-h-0 overflow-hidden",
        showConversationList && "hidden md:flex"
      )}
    >
      {selectedConversation ? (
        <>
          {/* COMPACT & SEQUENTIAL HEADER */}
          <div className="px-3 sm:px-4 py-2 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-2xs z-20 sticky top-0 shrink-0 min-w-0">
            <div className="flex items-center justify-between gap-2 sm:gap-3 min-w-0">
              {/* Left Section: User info & identity */}
              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                {/* Mobile back to list */}
                <button
                  type="button"
                  onClick={() => setShowConversationList(true)}
                  className="md:hidden p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors shrink-0"
                  aria-label="Back to conversations"
                >
                  <ChevronLeft size={16} />
                </button>

                {/* Avatar */}
                <div className="relative shrink-0">
                  <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-slate-100 p-0.5 border border-slate-200 shadow-2xs">
                    <div className="w-full h-full rounded-full overflow-hidden relative">
                      {selectedConversation.profilePictureUrl ? (
                        <img
                          src={selectedConversation.profilePictureUrl}
                          alt={`${selectedConversation.username || 'User'} profile picture`}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-slate-50 text-slate-400">
                          <User size={15} />
                        </div>
                      )}
                    </div>
                  </div>
                  <div
                    className={cn(
                      "absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-white shadow-2xs",
                      selectedConversation.isAiActive ? "bg-emerald-500" : "bg-slate-400"
                    )}
                    title={selectedConversation.isAiActive ? "AI Copilot Active" : "Manual Mode"}
                  />
                </div>

                {/* Title & Metadata */}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <a
                      href={`https://instagram.com/${selectedConversation.username}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs sm:text-sm font-bold text-slate-900 tracking-tight hover:text-blue-600 transition-colors flex items-center gap-1 truncate"
                      title="View profile on Instagram"
                    >
                      <span className="truncate">{selectedConversation.fullName || `@${selectedConversation.username}`}</span>
                      <ArrowUpRight size={11} className="text-slate-400 shrink-0" />
                    </a>

                    {/* Single Prioritized Status Badge */}
                    {(() => {
                      const dealVal = (selectedConversation as any).dealValue || (selectedConversation as any).engagementSummary?.dealValue;
                      const isWon = selectedConversation.status === 'Closed Won' || (dealVal && Number(dealVal) > 0);
                      if (isWon) {
                        return (
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200 shrink-0">
                            Won
                          </span>
                        );
                      }
                      if (
                        selectedConversation.tags?.some((t) => t.toLowerCase().includes('vip')) ||
                        (selectedConversation as any).vipIntent ||
                        (selectedConversation as any).conversationContext?.vipIntent
                      ) {
                        return (
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200 shrink-0">
                            VIP
                          </span>
                        );
                      }
                      if (selectedConversation.isQualified) {
                        return (
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
                            Qualified
                          </span>
                        );
                      }
                      return null;
                    })()}
                  </div>

                  {/* Subline metadata */}
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-400 truncate">
                    <span>@{selectedConversation.username}</span>
                    <span>•</span>
                    <span className="truncate">
                      {new Date(selectedConversation.lastMessageAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    {selectedConversation.originAutomation && (
                      <>
                        <span>•</span>
                        <span className="truncate max-w-[110px] text-indigo-600 font-medium">
                          {selectedConversation.originAutomation.automationName}
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Right Section: Assign, Archive, AI Toggle, Meta Sync, Lead Details Toggle */}
              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                {/* Assign Popover Pill (OWNER/ADMIN) or minimal Assign to Me (MAINTAINER, hidden once claimed) */}
                {!isViewer && onAssignConversation && (userRole === 'OWNER' || userRole === 'ADMIN') && (
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setShowAssignPopover((v) => !v)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-lg border bg-white text-slate-700 border-slate-200 hover:bg-slate-50 transition-all cursor-pointer whitespace-nowrap shrink-0"
                      title="Assign conversation to a teammate"
                    >
                      <UserPlus size={12} className="text-blue-600" />
                      <span className="max-w-[90px] truncate">
                        {selectedConversation.assignedTo?.name || selectedConversation.assignedTo?.email || 'Assign'}
                      </span>
                    </button>
                    {showAssignPopover && (
                      <div className="absolute right-0 mt-1.5 w-56 rounded-xl bg-white border border-slate-200 shadow-xl p-1.5 z-40 space-y-0.5">
                        {currentUserId && selectedConversation.assignedToUserId !== currentUserId && (
                          <button
                            type="button"
                            onClick={() => {
                              setShowAssignPopover(false);
                              onAssignConversation(selectedConversation.id, currentUserId);
                            }}
                            className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-semibold text-blue-700 hover:bg-blue-50 cursor-pointer"
                          >
                            Assign to Me
                          </button>
                        )}
                        {teamMembers.map((m) => (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => {
                              setShowAssignPopover(false);
                              onAssignConversation(selectedConversation.id, m.id);
                            }}
                            className={cn(
                              "w-full text-left px-2.5 py-1.5 rounded-lg text-xs flex items-center justify-between cursor-pointer",
                              selectedConversation.assignedToUserId === m.id
                                ? "bg-slate-100 font-bold text-slate-900"
                                : "text-slate-700 hover:bg-slate-50"
                            )}
                          >
                            <span className="truncate">{m.name || m.email}</span>
                            <span className="text-[10px] uppercase text-slate-400 ml-2">{m.role}</span>
                          </button>
                        ))}
                        {selectedConversation.assignedToUserId && (
                          <button
                            type="button"
                            onClick={() => {
                              setShowAssignPopover(false);
                              onAssignConversation(selectedConversation.id, null);
                            }}
                            className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs text-rose-600 hover:bg-rose-50 border-t border-slate-100 mt-1 pt-1.5 cursor-pointer"
                          >
                            Unassign
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                )}
                {!isViewer && onAssignConversation && userRole !== 'OWNER' && userRole !== 'ADMIN' && !selectedConversation.assignedToUserId && currentUserId && (
                  <button
                    type="button"
                    onClick={() => onAssignConversation(selectedConversation.id, currentUserId)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-lg border bg-white text-blue-700 border-blue-200 hover:bg-blue-50 transition-all cursor-pointer whitespace-nowrap shrink-0"
                    title="Claim this unassigned conversation"
                  >
                    <UserPlus size={12} className="text-blue-600" />
                    <span>Assign to Me</span>
                  </button>
                )}

                {/* Archive / Unarchive Button */}
                {!isViewer && onArchiveConversation && (
                  <button
                    type="button"
                    onClick={() => onArchiveConversation(selectedConversation.id, !selectedConversation.archivedAt)}
                    className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 border border-slate-200 bg-white transition-colors shrink-0 cursor-pointer"
                    title={selectedConversation.archivedAt ? "Unarchive conversation" : "Archive conversation"}
                  >
                    {selectedConversation.archivedAt ? <ArchiveRestore size={13} /> : <Archive size={13} />}
                  </button>
                )}

                {/* Sleek AI Toggle Pill */}
                {!isViewer && (
                <button
                  type="button"
                  onClick={() => onToggleAI(selectedConversation.id, !selectedConversation.isAiActive)}
                  className={cn(
                    "inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-lg border transition-all cursor-pointer whitespace-nowrap shrink-0",
                    selectedConversation.isAiActive
                      ? "bg-violet-50 text-violet-700 border-violet-200 hover:bg-violet-100/70 shadow-2xs"
                      : "bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200/70"
                  )}
                  title={selectedConversation.isAiActive ? "AI Copilot active (responding). Click to take over manually." : "Manual mode. Click to activate AI Copilot."}
                >
                  <Sparkles size={11} className={selectedConversation.isAiActive ? "text-violet-600" : "text-slate-400"} />
                  <span>{selectedConversation.isAiActive ? "AI Active" : "AI Off"}</span>
                </button>
                )}

                {/* Live Sync Status Indicator */}
                {realtimeStatus === 'connected' && (
                  <span
                    className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-semibold border border-emerald-200 shrink-0"
                    title="Real-time sub-second sync active"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    Live
                  </span>
                )}

                {/* Meta Instagram Sync Button */}
                <button
                  type="button"
                  onClick={handleSyncMeta}
                  disabled={isSyncingMeta}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors shrink-0 disabled:opacity-50 cursor-pointer"
                  title="Sync full conversation & read receipts from Meta Instagram"
                >
                  <RefreshCw size={13} className={cn(isSyncingMeta && "animate-spin text-blue-600")} />
                </button>

                {/* Sidebar Toggle with clear Lead Details indicator */}
                <button
                  type="button"
                  onClick={() => setShowRightSidebar(!showRightSidebar)}
                  className={cn(
                    "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all shrink-0 cursor-pointer",
                    showRightSidebar
                      ? "bg-blue-50 text-blue-700 border-blue-200 shadow-2xs font-bold"
                      : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                  )}
                  title={showRightSidebar ? "Hide Lead Details" : "Show Lead Details"}
                  aria-label="Toggle lead details sidebar"
                >
                  <Layout size={13} className={showRightSidebar ? "text-blue-600" : "text-slate-500"} />
                  <span className="hidden sm:inline">Lead Details</span>
                </button>
              </div>
            </div>
          </div>

          <div className="flex-1 flex flex-col lg:flex-row overflow-hidden min-h-0 min-w-0 lg:max-h-[calc(100vh-8rem)]">
            {/* Messages */}
            <div className="flex-1 flex flex-col min-h-0 min-w-0 overflow-hidden">
              <div ref={messagesContainerRef} className="flex-1 overflow-y-auto overflow-x-hidden px-3 sm:px-5 py-4 space-y-4 min-h-0 custom-scrollbar">
                {loading ? (
                  <div className="flex flex-col items-center justify-center h-full">
                    <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600 mb-3"></div>
                    <p className="text-sm text-slate-500">Loading messages...</p>
                  </div>
                ) : messages.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-slate-400 opacity-60">
                    <MessageSquare size={40} className="mb-3 text-slate-200" />
                    <p className="text-sm font-medium">No messages yet</p>
                  </div>
                ) : (
                  <>
                    {/* Load older messages sentinel at top */}
                    {hasMoreMessages && (
                      <div ref={messagesStartRef} className="flex justify-center py-2">
                        {loadingOlderMessages ? (
                          <div className="flex items-center gap-2 text-sm text-slate-500">
                            <div className="animate-spin rounded-full h-4 w-4 border-2 border-slate-200 border-t-blue-500"></div>
                            <span>Loading older messages...</span>
                          </div>
                        ) : null}
                      </div>
                    )}
                    {messages.map((message) => {
                      const isSystemAudit = Boolean((message as any).engagementData?.isSystemAudit);
                      if (isSystemAudit) {
                        return (
                          <div key={message.id} className="flex w-full justify-center my-1.5">
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-slate-100 border border-slate-200/80 text-[11px] text-slate-500">
                              <span>{message.content}</span>
                              <span className="text-slate-400">·</span>
                              <span className="text-slate-400 font-mono text-[10px]">
                                {formatMessageTime(message.sentAt)}
                              </span>
                            </span>
                          </div>
                        );
                      }

                      const isWhisper = message.messageType === 'INTERNAL_NOTE' || (message as any).engagementData?.isWhisper;
                      if (isWhisper) {
                        return (
                          <div key={message.id} className="flex w-full justify-center my-2">
                            <div className="w-full max-w-[92%] sm:max-w-[85%] bg-amber-50/90 border border-amber-300/80 rounded-xl p-3 shadow-2xs text-amber-900">
                              <div className="flex items-center justify-between mb-1">
                                <div className="flex items-center gap-1.5 text-xs font-bold text-amber-800">
                                  <Lock size={12} className="text-amber-600" />
                                  <span>Whisper Note ({message.engagementData?.authorName || 'Internal Team'})</span>
                                </div>
                                <span className="text-[10px] text-amber-700 font-mono">
                                  {formatMessageTime(message.sentAt)}
                                </span>
                              </div>
                              <p className="text-xs text-amber-950 whitespace-pre-wrap leading-relaxed">{message.content}</p>
                              <div className="mt-1.5 text-[9.5px] text-amber-700/80 flex items-center gap-1">
                                <span>🔒 Team-private note. Injected into AI Co-Pilot prompt; never sent to Instagram.</span>
                              </div>
                            </div>
                          </div>
                        );
                      }

                      const isAi = message.direction === 'OUTBOUND' && (message.isFromAi || (message as any).isAiGenerated);
                      const isHumanOutbound = message.direction === 'OUTBOUND' && !isAi;
                      const isAudio = message.messageType === 'AUDIO' || Boolean(message.mediaUrl && /\.(mp3|wav|m4a|ogg|aac)(\?.*)?$/i.test(message.mediaUrl));
                      const isImage = Boolean(message.mediaUrl && /\.(jpg|jpeg|png|gif|webp)(\?.*)?$/i.test(message.mediaUrl));
                      const isReel = message.messageType === 'REEL_SHARE' || Boolean((message as any).engagementData?.reelUrl);

                      return (
                        <div key={message.id} className={cn("flex w-full", message.direction === 'OUTBOUND' ? 'justify-end' : 'justify-start')}>
                          <div className={cn(
                            "max-w-[85%] sm:max-w-[75%] lg:max-w-[70%] rounded-xl lg:rounded-2xl px-3.5 py-2.5 text-sm break-words leading-relaxed shadow-2xs",
                            isAi
                              ? "bg-gradient-to-r from-violet-600 to-indigo-600 text-white rounded-br-xs"
                              : isHumanOutbound
                                ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-br-xs"
                                : "bg-white text-slate-800 border border-slate-200/80 rounded-bl-xs shadow-2xs"
                          )}>
                            {isAi && (
                              <div className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-violet-200 mb-1">
                                <Sparkles size={11} className="text-violet-300" />
                                <span>AI Sales Agent</span>
                              </div>
                            )}
                            {isHumanOutbound && (
                              <div className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-blue-200 mb-1">
                                <User size={11} className="text-blue-200" />
                                <span>Team (Human)</span>
                              </div>
                            )}

                            <div>{message.content}</div>

                            {/* Instagram Reel Card */}
                            {isReel && (
                              <div className="mt-2 bg-gradient-to-br from-purple-950 via-pink-950 to-rose-950 text-white rounded-xl p-3 max-w-xs shadow-md border border-white/20">
                                <div className="flex items-center gap-2 mb-2">
                                  <div className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center shrink-0">
                                    <Film size={14} className="text-white" />
                                  </div>
                                  <div>
                                    <p className="text-xs font-bold leading-tight">Instagram Reel</p>
                                    <p className="text-[10px] text-white/70">Shared via direct message</p>
                                  </div>
                                </div>
                                {(message as any).engagementData?.reelCover && (
                                  <img
                                    src={(message as any).engagementData.reelCover}
                                    alt="Reel preview"
                                    className="rounded-lg mb-2 max-h-40 w-full object-cover"
                                  />
                                )}
                                <a
                                  href={(message as any).engagementData?.reelUrl || message.mediaUrl || 'https://instagram.com'}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-pink-300 hover:text-white underline mt-0.5"
                                >
                                  <Play size={12} className="fill-current" /> Watch Reel on Instagram
                                </a>
                              </div>
                            )}

                            {message.mediaUrl && !isReel && (
                              <div className="mt-2">
                                {isAudio ? (
                                  <div className="bg-white/15 rounded-lg p-1.5 backdrop-blur-xs">
                                    <audio controls src={message.mediaUrl} className="w-full h-8" />
                                  </div>
                                ) : isImage ? (
                                  <img
                                    src={message.mediaUrl}
                                    alt="attachment"
                                    className="rounded-lg max-h-56 object-cover border border-white/20"
                                  />
                                ) : (
                                  <a
                                    href={message.mediaUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-xs underline hover:opacity-80 block truncate"
                                  >
                                    📎 View Attachment
                                  </a>
                                )}
                              </div>
                            )}

                            <div className={cn(
                              "text-[9.5px] mt-1 flex items-center justify-end gap-1.5",
                              message.direction === 'OUTBOUND' ? "text-white/70" : "text-slate-400"
                            )}>
                              <span>{formatMessageTime(message.sentAt)}</span>
                              {message.direction === 'OUTBOUND' && (
                                (message as any).seenAt ? (
                                  <span
                                    className="flex items-center gap-0.5 text-blue-200 font-semibold"
                                    title={`Seen ${new Date((message as any).seenAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`}
                                  >
                                    <CheckCheck size={12} className="text-blue-200" />
                                    <span className="text-[9px]">Seen</span>
                                  </span>
                                ) : (
                                  <Check size={11} className="opacity-70" />
                                )
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* AI Paused Banner & Ghostwriter Co-Pilot */}
              {!selectedConversation.isAiActive && (
                <div className="px-3 py-1.5 bg-amber-50/80 border-t border-amber-200/60 flex items-center justify-between gap-2 shrink-0">
                  <div className="flex items-center gap-1.5 text-xs text-amber-800 font-medium">
                    <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse shrink-0" />
                    <span>Smart Takeover active (AI paused). You are responding directly.</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleGetSuggestedReplies}
                    disabled={loadingSuggestions}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold bg-white text-violet-700 hover:text-violet-900 border border-violet-200 rounded-lg shadow-2xs hover:shadow-xs transition-all cursor-pointer"
                    title="Generate 3 AI suggested replies (Quick, Discovery, Closing CTA)"
                  >
                    {loadingSuggestions ? (
                      <>
                        <Loader2 size={12} className="animate-spin text-violet-600" />
                        <span>Generating...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles size={12} className="text-violet-600" />
                        <span>Suggest Reply</span>
                      </>
                    )}
                  </button>
                </div>
              )}

              {/* AI Co-Pilot Suggestion Chips */}
              {suggestedReplies.length > 0 && (
                <div className="px-3 py-2 bg-violet-50/80 border-t border-violet-100 flex flex-col gap-1.5 animate-in slide-in-from-bottom-1 shrink-0">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-violet-700 flex items-center gap-1">
                      <Sparkles size={11} /> AI Suggested Replies
                    </span>
                    <button
                      type="button"
                      onClick={() => setSuggestedReplies([])}
                      className="text-slate-400 hover:text-slate-600 text-[11px] p-0.5"
                    >
                      <XCircle size={13} />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
                    {suggestedReplies.map((item, idx) => {
                      const text = typeof item === 'string' ? item : item?.text || '';
                      const title = (typeof item === 'object' && item?.title)
                        ? item.title
                        : ['Quick Reply', 'Discovery Question', 'Closing CTA'][idx] || `Option ${idx + 1}`;

                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            setNewMessage(text);
                            setSuggestedReplies([]);
                          }}
                          className="p-2 text-left bg-white hover:bg-violet-100/60 border border-violet-200/80 rounded-xl transition-all shadow-2xs group cursor-pointer"
                        >
                          <span className="block text-[9.5px] font-bold uppercase tracking-wider text-violet-600 mb-0.5">
                            {title}
                          </span>
                          <p className="text-xs text-slate-700 line-clamp-2 group-hover:text-violet-950">
                            "{text}"
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Composer Area with Whisper Mode & Master Asset Launcher */}
              <div className="p-3 bg-white border-t border-slate-100 shrink-0 z-0 relative">
                {/* Top Control Bar: [Chat | Whisper Note] Switcher & Assets Launcher Toggle */}
                <div className="max-w-4xl mx-auto flex items-center justify-between pb-2 mb-1.5 border-b border-slate-100">
                  <div className="flex items-center gap-1 bg-slate-100/80 p-0.5 rounded-lg border border-slate-200/60 text-xs font-semibold">
                    <button
                      type="button"
                      onClick={() => setIsWhisperMode(false)}
                      className={cn(
                        "px-2.5 py-1 rounded-md transition-all flex items-center gap-1.5 cursor-pointer text-[11px]",
                        !isWhisperMode ? "bg-white text-blue-700 shadow-2xs font-bold" : "text-slate-500 hover:text-slate-800"
                      )}
                    >
                      <MessageSquare size={12} />
                      <span>Instagram DM</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsWhisperMode(true)}
                      className={cn(
                        "px-2.5 py-1 rounded-md transition-all flex items-center gap-1.5 cursor-pointer text-[11px]",
                        isWhisperMode ? "bg-amber-500 text-white shadow-2xs font-bold" : "text-amber-700 hover:text-amber-900"
                      )}
                    >
                      <Lock size={12} />
                      <span>Whisper Note</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {/* Meta Messaging Window Status */}
                    {isHumanAgentWindow && (
                      <div
                        className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200/80 shadow-2xs"
                        title="Meta 24-hour standard window has passed. Meta allows human operators to reply up to 7 days using the HUMAN_AGENT tag."
                      >
                        <ShieldCheck size={12} className="text-indigo-600 shrink-0" />
                        <span>7-Day Human Tag Active</span>
                      </div>
                    )}
                    {isWindowExpired && (
                      <div
                        className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-rose-50 text-rose-700 border border-rose-200/80 shadow-2xs"
                        title="Meta 7-day messaging window has closed. The lead must message your account first."
                      >
                        <AlertTriangle size={12} className="text-rose-600 shrink-0" />
                        <span>7-Day Window Closed</span>
                      </div>
                    )}
                    {isWithin24Hours && (
                      <div
                        className="hidden md:inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium text-emerald-700 bg-emerald-50/70 border border-emerald-200/60"
                        title="Standard Meta 24-hour messaging window is active."
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                        <span>24h Window Active</span>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => setShowAssetLauncher(!showAssetLauncher)}
                      className={cn(
                        "inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-lg border transition-all cursor-pointer shadow-2xs",
                        showAssetLauncher
                          ? "bg-indigo-600 text-white border-indigo-600"
                          : "bg-white text-indigo-700 hover:bg-indigo-50 border-indigo-200"
                      )}
                      title="1-Click Master Asset Launcher (Payments, Calendars, Case Studies, Decks)"
                    >
                      <Zap size={12} className={cn(showAssetLauncher ? "text-amber-300" : "text-indigo-600")} />
                      <span>Assets</span>
                    </button>
                  </div>
                </div>

                {/* Feature 5: 1-Click Master Asset Launcher Popover */}
                {showAssetLauncher && (
                  <div className="max-w-4xl mx-auto mb-2 bg-white rounded-2xl shadow-xl border border-indigo-200/90 overflow-hidden text-xs animate-in fade-in slide-in-from-bottom-2 duration-150 z-50">
                    <div className="px-3.5 py-2.5 bg-indigo-50/80 border-b border-indigo-100 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-5 h-5 rounded-md bg-indigo-600 text-white flex items-center justify-center font-bold">
                          <Zap size={12} />
                        </div>
                        <div>
                          <h4 className="text-xs font-bold text-indigo-950">Master Sales Asset Launcher</h4>
                          <p className="text-[10px] text-indigo-600/90">Click any asset to insert directly into conversation</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <a
                          href={`/dashboard/${companyId}/settings`}
                          className="text-[10px] font-bold text-indigo-700 hover:underline flex items-center gap-0.5"
                          target="_blank"
                        >
                          <Plus size={10} /> Add More Assets
                        </a>
                        <button
                          type="button"
                          onClick={() => setShowAssetLauncher(false)}
                          className="text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
                        >
                          <XCircle size={14} />
                        </button>
                      </div>
                    </div>

                    {/* Asset Category Tabs */}
                    <div className="flex border-b border-slate-100 bg-slate-50/60 p-1 gap-1">
                      {[
                        { id: 'payment_links', label: '💳 Payment Links' },
                        { id: 'calendars', label: '📅 Calendars' },
                        { id: 'testimonials', label: '🌟 Proof / Case Studies' },
                        { id: 'docs', label: '📄 Documents' },
                      ].map((tab) => (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setActiveAssetTab(tab.id as any)}
                          className={cn(
                            "px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center gap-1",
                            activeAssetTab === tab.id
                              ? "bg-white text-indigo-900 shadow-2xs border border-slate-200/80 font-bold"
                              : "text-slate-600 hover:text-slate-900"
                          )}
                        >
                          <span>{tab.label}</span>
                        </button>
                      ))}
                    </div>

                    {/* Asset Cards Grid */}
                    <div className="p-2 grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto custom-scrollbar">
                      {masterAssets[activeAssetTab]?.length > 0 ? (
                        masterAssets[activeAssetTab].map((asset: any) => (
                          <div
                            key={asset.id}
                            onClick={() => {
                              setNewMessage((prev) => (prev ? `${prev} ${asset.hook}` : asset.hook));
                              setShowAssetLauncher(false);
                            }}
                            className="p-2.5 rounded-xl border border-slate-200/80 hover:border-indigo-300 hover:bg-indigo-50/40 transition-all cursor-pointer group shadow-2xs"
                          >
                            <div className="flex items-center justify-between mb-1">
                              <p className="font-bold text-xs text-slate-800 group-hover:text-indigo-950 truncate">
                                {asset.title}
                              </p>
                              <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded border border-indigo-100">
                                Insert ⚡
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-500 line-clamp-2 leading-snug">
                              {asset.hook}
                            </p>
                          </div>
                        ))
                      ) : (
                        <div className="col-span-full py-6 px-4 text-center">
                          <p className="text-xs text-slate-500 font-medium">
                            No assets configured yet. Add them in Settings -&gt; Sales Prompt.
                          </p>
                          {companyId && (
                            <a
                              href={`/dashboard/${companyId}/settings`}
                              className="inline-flex items-center gap-1 text-[11px] text-indigo-600 hover:text-indigo-800 font-semibold mt-2 underline"
                            >
                              Go to Settings <ExternalLink size={10} />
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Canned Shortcuts Autocomplete Popover */}
                {showShortcutPopup && filteredShortcuts.length > 0 && (
                  <div className="max-w-4xl mx-auto mb-2 bg-white rounded-2xl shadow-xl border border-slate-200/90 overflow-hidden text-xs animate-in fade-in slide-in-from-bottom-2 duration-150 z-50">
                    <div className="px-3.5 py-2 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                      <div className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-[10px] text-slate-500">
                        <Zap size={12} className="text-blue-600" />
                        Canned Message Shortcuts
                      </div>
                      <span className="text-[10px] text-slate-400">
                        Use <kbd className="px-1 py-0.5 bg-white border border-slate-200 rounded">↑</kbd> <kbd className="px-1 py-0.5 bg-white border border-slate-200 rounded">↓</kbd> to navigate, <kbd className="px-1 py-0.5 bg-white border border-slate-200 rounded">Enter</kbd> to insert
                      </span>
                    </div>
                    <div className="max-h-48 overflow-y-auto divide-y divide-slate-100 p-1 custom-scrollbar">
                      {filteredShortcuts.map((sc, idx) => (
                        <div
                          key={sc.id || idx}
                          onClick={() => handleSelectShortcut(sc)}
                          className={cn(
                            "p-2.5 rounded-xl cursor-pointer transition-all flex items-start gap-2.5",
                            selectedShortcutIndex === idx ? "bg-blue-50/80 text-blue-900" : "hover:bg-slate-50 text-slate-700"
                          )}
                        >
                          <span className="font-mono font-bold text-[11px] px-2 py-0.5 rounded-md bg-blue-100 text-blue-700 shrink-0 border border-blue-200/60">
                            {sc.shortcut}
                          </span>
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-xs text-slate-900 truncate">
                              {sc.title}
                            </p>
                            <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">
                              {sc.message}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Feature 4: Whisper Mode Composer (hidden for Viewers) */}
                {isViewer ? (
                  <div className="max-w-4xl mx-auto p-2.5 rounded-xl bg-white border border-slate-200 text-center text-xs text-slate-500">
                    View-only access: You cannot send messages or modify conversations.
                  </div>
                ) : isWhisperMode ? (
                  /* Feature 4: Whisper Mode Composer */
                  <div className="max-w-4xl mx-auto flex items-end gap-2 bg-amber-50/90 p-2 rounded-xl border border-amber-300 shadow-xs focus-within:ring-2 focus-within:ring-amber-500/20">
                    <div className="p-1.5 rounded-lg text-amber-700 shrink-0">
                      <Lock size={16} />
                    </div>
                    <textarea
                      value={whisperDraft}
                      onChange={(e) => setWhisperDraft(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          handleSendWhisperNote();
                        }
                      }}
                      placeholder="Type internal whisper note (for teammates & AI Co-Pilot only; never sent to Instagram)..."
                      className="flex-1 bg-transparent border-none px-2 py-1.5 text-xs text-amber-950 placeholder:text-amber-700/60 resize-none max-h-28 min-h-[38px] focus:outline-none"
                      rows={1}
                    />
                    <button
                      type="button"
                      onClick={handleSendWhisperNote}
                      disabled={!whisperDraft.trim() || isSendingWhisper}
                      className={cn(
                        "inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold rounded-lg text-white transition-all shadow-xs shrink-0 cursor-pointer",
                        !whisperDraft.trim() || isSendingWhisper
                          ? "bg-amber-300 cursor-not-allowed"
                          : "bg-amber-600 hover:bg-amber-700 shadow-amber-600/20"
                      )}
                    >
                      {isSendingWhisper ? <Loader2 size={14} className="animate-spin" /> : <Lock size={14} />}
                      <span>Save Whisper</span>
                    </button>
                  </div>
                ) : (
                  <>
                    {/* Meta 7-Day Window Expired Notice */}
                    {isWindowExpired && !isWhisperMode && (
                      <div className="max-w-4xl mx-auto mb-2 p-2.5 bg-amber-50/90 border border-amber-200 rounded-xl flex items-center justify-between text-xs text-amber-900 shadow-2xs">
                        <div className="flex items-center gap-2">
                          <AlertTriangle size={15} className="text-amber-600 shrink-0" />
                          <span>
                            <strong>Meta 7-day window closed:</strong> Lead last messaged {Math.max(1, Math.floor((hoursSinceLastInbound || 0) / 24))} days ago. Meta will reject outgoing DMs until the lead sends a message.
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setIsWhisperMode(true)}
                          className="font-semibold text-amber-800 underline hover:text-amber-950 shrink-0 ml-2 cursor-pointer"
                        >
                          Leave internal note
                        </button>
                      </div>
                    )}

                    {/* Normal Composer */}
                    <div className="max-w-4xl mx-auto flex items-end gap-2 bg-slate-50/80 p-1.5 rounded-xl border border-slate-200 focus-within:ring-2 focus-within:ring-blue-500/20 focus-within:border-blue-500 transition-all shadow-xs">
                      <textarea
                        value={newMessage}
                        onChange={handleInputChange}
                        onKeyDown={(e) => {
                          if (showShortcutPopup && filteredShortcuts.length > 0) {
                            if (e.key === 'ArrowDown') {
                              e.preventDefault();
                              setSelectedShortcutIndex((prev) => (prev + 1) % filteredShortcuts.length);
                              return;
                            }
                            if (e.key === 'ArrowUp') {
                              e.preventDefault();
                              setSelectedShortcutIndex((prev) => (prev - 1 + filteredShortcuts.length) % filteredShortcuts.length);
                              return;
                            }
                            if (e.key === 'Enter' || e.key === 'Tab') {
                              e.preventDefault();
                              handleSelectShortcut(filteredShortcuts[selectedShortcutIndex]);
                              return;
                            }
                            if (e.key === 'Escape') {
                              e.preventDefault();
                              setShowShortcutPopup(false);
                              return;
                            }
                          }
                          if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            if (!isWindowExpired) {
                              handleSendMessage();
                            }
                          }
                        }}
                        placeholder={
                          isWindowExpired
                            ? "Meta 7-day window closed. Lead must message first (or switch to Whisper Note)..."
                            : "Type a message, '/' for shortcuts, or click Assets ⚡..."
                        }
                        className="flex-1 bg-transparent border-none px-2 py-2 text-sm focus:outline-none placeholder:text-slate-400 text-slate-700 resize-none max-h-28 min-h-[40px]"
                        rows={1}
                      />

                      <button
                        onClick={() => handleSendMessage()}
                        disabled={!newMessage.trim() || sending || isWindowExpired}
                        title={isWindowExpired ? "Meta 7-day window closed" : "Send message"}
                        className={cn(
                          "p-2 rounded-lg text-white transition-all shadow-xs shrink-0 cursor-pointer",
                          !newMessage.trim() || sending || isWindowExpired
                            ? "bg-slate-300 cursor-not-allowed"
                            : "bg-blue-600 hover:bg-blue-700 active:translate-y-0.5 shadow-blue-500/20"
                        )}
                      >
                        <Send size={16} />
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>

            {children}
          </div>
        </>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center text-slate-400">
          <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4 animate-pulse">
            <MessageSquare size={28} className="text-slate-300" />
          </div>
          <h3 className="text-sm font-semibold text-slate-700">Select a Conversation</h3>
          <p className="text-xs max-w-xs text-center text-slate-500 mt-1.5">
            Choose a lead from the list to view their scoring, history, and start selling.
          </p>
        </div>
      )}
    </div>
  );
}
