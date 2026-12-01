"use client";

import React from "react";
import { UserX, Crown } from "lucide-react";
import {
  AiAgentExitIntentConfig,
  AiAgentVipEscalationConfig,
} from "@/lib/automation/ai-agent-types";

interface ExitVipEscalationTabProps {
  exitIntent: AiAgentExitIntentConfig;
  setExitIntent: React.Dispatch<React.SetStateAction<AiAgentExitIntentConfig>>;
  vipEscalation: AiAgentVipEscalationConfig;
  setVipEscalation: React.Dispatch<React.SetStateAction<AiAgentVipEscalationConfig>>;
  newKeywordInput: string;
  setNewKeywordInput: React.Dispatch<React.SetStateAction<string>>;
  newVipKeywordInput: string;
  setNewVipKeywordInput: React.Dispatch<React.SetStateAction<string>>;
  availableStages: string[];
  availableTags: string[];
}

export function ExitVipEscalationTab({
  exitIntent,
  setExitIntent,
  vipEscalation,
  setVipEscalation,
  newKeywordInput,
  setNewKeywordInput,
  newVipKeywordInput,
  setNewVipKeywordInput,
  availableStages,
  availableTags,
}: ExitVipEscalationTabProps) {
  return (
        <div className="space-y-6">
          {/* Negative Exit Intent Card */}
          <div className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-sm font-bold text-slate-900 tracking-tight flex items-center gap-2">
                  <UserX className="w-4 h-4 text-rose-600" />
                  <span>Negative Exit Intent & Unsubscribe Handoff</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Safely detect when leads ask to stop or unsubscribe to protect brand reputation and prevent spam flags.
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={exitIntent.enabled ?? true}
                  onChange={(e) =>
                    setExitIntent({
                      ...exitIntent,
                      enabled: e.target.checked,
                    })
                  }
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-rose-600"></div>
              </label>
            </div>

            {exitIntent.enabled && (
              <div className="space-y-4">
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-700 block mb-1">
                    Exit Trigger Keywords
                  </label>
                  <div className="flex flex-wrap gap-1.5 mb-2">
                    {(exitIntent.keywords || []).map((kw) => (
                      <span
                        key={kw}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200"
                      >
                        {kw}
                        <button
                          type="button"
                          onClick={() => {
                            setExitIntent({
                              ...exitIntent,
                              keywords: (exitIntent.keywords || []).filter((k) => k !== kw),
                            });
                          }}
                          className="hover:text-rose-900 cursor-pointer ml-0.5"
                        >
                          ✕
                        </button>
                      </span>
                    ))}
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={newKeywordInput}
                      onChange={(e) => setNewKeywordInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && newKeywordInput.trim()) {
                          e.preventDefault();
                          const val = newKeywordInput.trim().toLowerCase();
                          if (!exitIntent.keywords?.includes(val)) {
                            setExitIntent({
                              ...exitIntent,
                              keywords: [...(exitIntent.keywords || []), val],
                            });
                          }
                          setNewKeywordInput("");
                        }
                      }}
                      placeholder="Add keyword (e.g. optout, quit, dont message) and press Enter..."
                      className="flex-1 text-xs border border-slate-200 rounded-lg px-3 py-1.5 bg-slate-50 focus:bg-white"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (newKeywordInput.trim()) {
                          const val = newKeywordInput.trim().toLowerCase();
                          if (!exitIntent.keywords?.includes(val)) {
                            setExitIntent({
                              ...exitIntent,
                              keywords: [...(exitIntent.keywords || []), val],
                            });
                          }
                          setNewKeywordInput("");
                        }
                      }}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg"
                    >
                      Add
                    </button>
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-700 block mb-1">
                    Polite Sign-Off DM Copy
                  </label>
                  <textarea
                    value={exitIntent.exitMessage || ""}
                    onChange={(e) => setExitIntent({ ...exitIntent, exitMessage: e.target.value })}
                    rows={2}
                    className="w-full text-xs border border-slate-200 rounded-lg p-2.5 bg-white text-slate-800"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100">
                  <label className="flex items-center gap-2 text-xs text-slate-700 font-medium">
                    <input
                      type="checkbox"
                      checked={exitIntent.disableAiOnExit ?? true}
                      onChange={(e) => setExitIntent({ ...exitIntent, disableAiOnExit: e.target.checked })}
                      className="rounded text-rose-600 focus:ring-rose-500"
                    />
                    <span>Automatically Disable AI on Exit</span>
                  </label>
                  <label className="flex items-center gap-2 text-xs text-slate-700 font-medium">
                    <input
                      type="checkbox"
                      checked={exitIntent.cancelPendingFollowUps ?? true}
                      onChange={(e) => setExitIntent({ ...exitIntent, cancelPendingFollowUps: e.target.checked })}
                      className="rounded text-rose-600 focus:ring-rose-500"
                    />
                    <span>Cancel All Pending Follow-Up Nudges</span>
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100 text-xs">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Assign CRM Pipeline Stage on Exit
                    </label>
                    <select
                      value={exitIntent.crmStageOnExit || ""}
                      onChange={(e) => setExitIntent({ ...exitIntent, crmStageOnExit: e.target.value })}
                      className="w-full text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 bg-white cursor-pointer"
                    >
                      <option value="">(None / Keep Current)</option>
                      {availableStages.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Apply CRM Tag on Exit
                    </label>
                    <select
                      value={exitIntent.crmTagOnExit || ""}
                      onChange={(e) => setExitIntent({ ...exitIntent, crmTagOnExit: e.target.value })}
                      className="w-full text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 bg-white cursor-pointer"
                    >
                      <option value="">(None / Keep Current)</option>
                      {availableTags.map((tg) => (
                        <option key={tg} value={tg}>
                          {tg}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* VIP Intent Escalation Card */}
          <div className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-sm font-bold text-slate-900 tracking-tight flex items-center gap-2">
                  <Crown className="w-4 h-4 text-amber-500" />
                  <span>VIP Intent Escalation & High-Value Closer Handoff</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Route high-ticket deals ($5,000+), team licenses, and enterprise contract inquiries directly to human senior closers.
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={vipEscalation.enabled ?? true}
                  onChange={(e) =>
                    setVipEscalation({
                      ...vipEscalation,
                      enabled: e.target.checked,
                    })
                  }
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-amber-500"></div>
              </label>
            </div>

            {vipEscalation.enabled && (
              <div className="space-y-4">
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-700 block mb-1">
                    VIP Trigger Keywords
                  </label>
                  <div className="flex flex-wrap gap-1.5 mb-2">
                    {(vipEscalation.keywords || []).map((kw) => (
                      <span
                        key={kw}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200"
                      >
                        {kw}
                        <button
                          type="button"
                          onClick={() => {
                            setVipEscalation({
                              ...vipEscalation,
                              keywords: (vipEscalation.keywords || []).filter((k) => k !== kw),
                            });
                          }}
                          className="hover:text-amber-950 cursor-pointer ml-0.5"
                        >
                          ✕
                        </button>
                      </span>
                    ))}
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={newVipKeywordInput}
                      onChange={(e) => setNewVipKeywordInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && newVipKeywordInput.trim()) {
                          e.preventDefault();
                          const val = newVipKeywordInput.trim().toLowerCase();
                          if (!vipEscalation.keywords?.includes(val)) {
                            setVipEscalation({
                              ...vipEscalation,
                              keywords: [...(vipEscalation.keywords || []), val],
                            });
                          }
                          setNewVipKeywordInput("");
                        }
                      }}
                      placeholder="Add keyword (e.g. enterprise, wire transfer, po) and press Enter..."
                      className="flex-1 text-xs border border-slate-200 rounded-lg px-3 py-1.5 bg-slate-50 focus:bg-white"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (newVipKeywordInput.trim()) {
                          const val = newVipKeywordInput.trim().toLowerCase();
                          if (!vipEscalation.keywords?.includes(val)) {
                            setVipEscalation({
                              ...vipEscalation,
                              keywords: [...(vipEscalation.keywords || []), val],
                            });
                          }
                          setNewVipKeywordInput("");
                        }
                      }}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg"
                    >
                      Add
                    </button>
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-700 block mb-1">
                    Warm Bridge DM to Prospect
                  </label>
                  <textarea
                    value={vipEscalation.bridgeMessage || ""}
                    onChange={(e) => setVipEscalation({ ...vipEscalation, bridgeMessage: e.target.value })}
                    rows={2}
                    className="w-full text-xs border border-slate-200 rounded-lg p-2.5 bg-white text-slate-800"
                  />
                </div>

                <div className="pt-2 border-t border-slate-100">
                  <label className="flex items-center gap-2 text-xs text-slate-700 font-medium">
                    <input
                      type="checkbox"
                      checked={vipEscalation.pauseAiOnHandoff ?? true}
                      onChange={(e) => setVipEscalation({ ...vipEscalation, pauseAiOnHandoff: e.target.checked })}
                      className="rounded text-amber-500 focus:ring-amber-400"
                    />
                    <span>Pause AI Automatically on VIP Handoff</span>
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100 text-xs">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Assign CRM Pipeline Stage on VIP
                    </label>
                    <select
                      value={vipEscalation.crmStageOnVip || ""}
                      onChange={(e) => setVipEscalation({ ...vipEscalation, crmStageOnVip: e.target.value })}
                      className="w-full text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 bg-white cursor-pointer"
                    >
                      <option value="">(None / Keep Current)</option>
                      {availableStages.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Apply CRM Tag on VIP
                    </label>
                    <select
                      value={vipEscalation.crmTagOnVip || ""}
                      onChange={(e) => setVipEscalation({ ...vipEscalation, crmTagOnVip: e.target.value })}
                      className="w-full text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 bg-white cursor-pointer"
                    >
                      <option value="">(None / Keep Current)</option>
                      {availableTags.map((tg) => (
                        <option key={tg} value={tg}>
                          {tg}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
  );
}
