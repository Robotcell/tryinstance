"use client";

import { useState } from 'react';
import { Tag, XCircle } from 'lucide-react';
import { logger } from '@/lib/logger';

export function TagInput({ conversationId, onTagAdded }: { conversationId: string; onTagAdded?: () => void }) {
  const [showInput, setShowInput] = useState(false);
  const [tagValue, setTagValue] = useState('');

  const handleAddTag = async () => {
    if (!tagValue.trim()) return;

    try {
      const response = await fetch('/api/sales-chat/tags', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          conversationId,
          action: 'add',
          tag: tagValue.trim(),
        }),
      });

      if (response.ok) {
        setTagValue('');
        setShowInput(false);
        // Trigger refresh callback
        if (onTagAdded) {
          onTagAdded();
        }
      }
    } catch (error) {
      logger.error('Error adding tag:', error);
    }
  };

  const handleRemoveTag = async (tag: string) => {
    try {
      const response = await fetch('/api/sales-chat/tags', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          conversationId,
          action: 'remove',
          tag: tag,
        }),
      });

      if (response.ok && onTagAdded) {
        onTagAdded();
      }
    } catch (error) {
      logger.error('Error removing tag:', error);
    }
  };

  if (showInput) {
    return (
      <div className="flex items-center gap-1 animate-in fade-in zoom-in duration-200">
        <input
          type="text"
          value={tagValue}
          onChange={(e) => setTagValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleAddTag();
            } else if (e.key === 'Escape') {
              setShowInput(false);
              setTagValue('');
            }
          }}
          onBlur={handleAddTag}
          placeholder="New tag..."
          className="w-24 px-2 py-1 text-xs border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
          autoFocus
        />
        <button
          onClick={() => {
            setShowInput(false);
            setTagValue('');
          }}
          className="text-slate-400 hover:text-slate-600 transition-colors"
        >
          <XCircle size={14} />
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={() => setShowInput(true)}
      className="flex items-center gap-1 px-2 py-1 text-xs font-medium text-slate-500 border border-dashed border-slate-300 rounded-md hover:bg-slate-50 hover:text-slate-700 transition-all"
    >
      <Tag size={12} />
      Add tag
    </button>
  );
}
