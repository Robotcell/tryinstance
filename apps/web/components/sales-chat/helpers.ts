export function formatMessageTime(dateInput: Date | string | null | undefined): string {
  if (!dateInput) return '';
  const d = new Date(dateInput);
  if (isNaN(d.getTime())) return '';
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHours = Math.floor(diffMin / 60);

  if (diffSec < 60) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  if (diffHours < 24 && d.getDate() === now.getDate()) {
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  if (d.getDate() === yesterday.getDate() && d.getMonth() === yesterday.getMonth() && d.getFullYear() === yesterday.getFullYear()) {
    return 'Yesterday';
  }
  return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
}

export function isConversationEqual(a: any, b: any): boolean {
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
