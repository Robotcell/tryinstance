"use client";

import { XCircle } from 'lucide-react';

export function TagDisplay({ tag, onRemove }: { tag: string; onRemove: () => void }) {
  return (
    <span className="group relative px-2 py-0.5 bg-blue-50 text-blue-700 text-xs font-medium rounded-md border border-blue-100 hover:bg-blue-100 transition-colors cursor-pointer">
      {tag}
      <button
        onClick={(e) => {
          e.stopPropagation();
          onRemove();
        }}
        className="ml-1.5 opacity-0 group-hover:opacity-100 transition-opacity text-blue-600 hover:text-blue-800"
        title="Remove tag"
      >
        <XCircle size={12} />
      </button>
    </span>
  );
}
