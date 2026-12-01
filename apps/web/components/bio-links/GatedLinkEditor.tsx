'use client';

import React, { useState } from 'react';
import { Lock, Unlock, Key, Mail, ChevronDown, ChevronUp } from 'lucide-react';

interface GatedLinkEditorProps {
  isGated?: boolean;
  gateType?: 'passcode' | 'email';
  passcode?: string | null;
  gateHint?: string | null;
  badgeText?: string;
  onChange: (updates: {
    isGated: boolean;
    gateType?: 'passcode' | 'email';
    passcode?: string | null;
    gateHint?: string | null;
    badgeText?: string;
  }) => void;
}

export function GatedLinkEditor({
  isGated = false,
  gateType = 'passcode',
  passcode = '',
  gateHint = '',
  badgeText = '',
  onChange,
}: GatedLinkEditorProps) {
  const [isOpen, setIsOpen] = useState<boolean>(Boolean(isGated));

  const handleToggle = (enabled: boolean) => {
    onChange({
      isGated: enabled,
      gateType: gateType || 'passcode',
      passcode: passcode || '',
      gateHint: gateHint || '',
      badgeText: enabled && !badgeText ? 'Locked Content' : badgeText,
    });
    if (enabled) {
      setIsOpen(true);
    }
  };

  return (
    <div className="mt-2.5 pt-2.5 border-t border-zinc-100">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-1.5 text-[11px] font-medium text-zinc-600 hover:text-zinc-900 transition-colors"
        >
          {isGated ? (
            <Lock className="w-3.5 h-3.5 text-amber-600" />
          ) : (
            <Unlock className="w-3.5 h-3.5 text-zinc-400" />
          )}
          <span>Link Protection / Passcode Gate</span>
          {isGated && (
            <span className="ml-1 text-[10px] bg-amber-50 text-amber-700 border border-amber-200 px-1.5 py-0.2 rounded font-semibold">
              {gateType === 'email' ? 'Email Gate' : 'Passcode Locked'}
            </span>
          )}
          {isOpen ? (
            <ChevronUp className="w-3 h-3 ml-0.5 text-zinc-400" />
          ) : (
            <ChevronDown className="w-3 h-3 ml-0.5 text-zinc-400" />
          )}
        </button>

        <label className="relative inline-flex items-center cursor-pointer">
          <input
            type="checkbox"
            checked={Boolean(isGated)}
            onChange={(e) => handleToggle(e.target.checked)}
            className="sr-only peer"
          />
          <div className="w-7 h-4 bg-zinc-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-zinc-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-amber-600"></div>
        </label>
      </div>

      {isOpen && (
        <div className="mt-2 p-3 rounded-lg bg-amber-50/40 border border-amber-100 space-y-2.5">
          {/* Gate Type Radio Options */}
          <div>
            <label className="block text-[10px] font-semibold text-zinc-600 mb-1">
              Gating Method
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onChange({ isGated: true, gateType: 'passcode', passcode, gateHint, badgeText })}
                className={`flex items-center gap-1.5 p-2 rounded-md border text-left transition-all ${
                  gateType === 'passcode'
                    ? 'bg-white border-amber-500 shadow-xs text-amber-950 font-semibold'
                    : 'bg-white/60 border-zinc-200 text-zinc-600 hover:bg-white'
                }`}
              >
                <Key className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                <div className="truncate">
                  <div className="text-[11px] leading-tight">Passcode</div>
                  <div className="text-[9px] text-zinc-400 leading-tight">Secret code or password</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => onChange({ isGated: true, gateType: 'email', passcode, gateHint, badgeText })}
                className={`flex items-center gap-1.5 p-2 rounded-md border text-left transition-all ${
                  gateType === 'email'
                    ? 'bg-white border-amber-500 shadow-xs text-amber-950 font-semibold'
                    : 'bg-white/60 border-zinc-200 text-zinc-600 hover:bg-white'
                }`}
              >
                <Mail className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                <div className="truncate">
                  <div className="text-[11px] leading-tight">Email Gate</div>
                  <div className="text-[9px] text-zinc-400 leading-tight">Collects email as lead</div>
                </div>
              </button>
            </div>
          </div>

          {/* Passcode input if passcode type */}
          {gateType === 'passcode' && (
            <div>
              <label className="block text-[10px] font-semibold text-zinc-600 mb-1">
                Secret Passcode / Keyword
              </label>
              <input
                type="text"
                value={passcode || ''}
                onChange={(e) =>
                  onChange({
                    isGated: true,
                    gateType: 'passcode',
                    passcode: e.target.value,
                    gateHint,
                    badgeText,
                  })
                }
                placeholder="e.g. VIP2026 or MEMBERS"
                className="w-full px-2.5 py-1.5 rounded-md border border-amber-200 bg-white text-xs font-mono font-bold text-zinc-800 focus:outline-none focus:ring-1 focus:ring-amber-500"
              />
            </div>
          )}

          {/* Unlock Hint */}
          <div>
            <label className="block text-[10px] font-semibold text-zinc-600 mb-1">
              Unlock Hint (optional)
            </label>
            <input
              type="text"
              value={gateHint || ''}
              onChange={(e) =>
                onChange({
                  isGated: true,
                  gateType,
                  passcode,
                  gateHint: e.target.value,
                  badgeText,
                })
              }
              placeholder="e.g. Check our Instagram Story for today's code"
              className="w-full px-2.5 py-1.5 rounded-md border border-amber-200 bg-white text-xs text-zinc-700 focus:outline-none focus:ring-1 focus:ring-amber-500"
            />
          </div>

          {/* Lock Badge Text */}
          <div>
            <label className="block text-[10px] font-semibold text-zinc-600 mb-1">
              Lock Badge Text
            </label>
            <input
              type="text"
              value={badgeText || ''}
              onChange={(e) =>
                onChange({
                  isGated: true,
                  gateType,
                  passcode,
                  gateHint,
                  badgeText: e.target.value,
                })
              }
              placeholder="e.g. VIP Only - Enter Code"
              className="w-full px-2.5 py-1.5 rounded-md border border-amber-200 bg-white text-xs text-zinc-700 focus:outline-none focus:ring-1 focus:ring-amber-500"
            />
          </div>
        </div>
      )}
    </div>
  );
}
