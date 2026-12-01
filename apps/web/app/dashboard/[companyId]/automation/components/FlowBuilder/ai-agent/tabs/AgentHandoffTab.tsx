"use client";

import React from "react";
import { Crown, UserX, X } from "lucide-react";
import { AiAgentNodeConfig } from "@/lib/automation/ai-agent-types";

interface AgentHandoffTabProps {
  config: AiAgentNodeConfig;
  setConfig: (next: AiAgentNodeConfig) => void;
  newExitKeyword: string;
  setNewExitKeyword: React.Dispatch<React.SetStateAction<string>>;
  newVipKeyword: string;
  setNewVipKeyword: React.Dispatch<React.SetStateAction<string>>;
  availableCompanyStatuses: string[];
  availableCompanyTags: string[];
}

export function AgentHandoffTab({
  config,
  setConfig,
  newExitKeyword,
  setNewExitKeyword,
  newVipKeyword,
  setNewVipKeyword,
  availableCompanyStatuses,
  availableCompanyTags,
}: AgentHandoffTabProps) {
  return (
        <div className="space-y-4">
          {/* Negative Exit Intent Card */}
          <div className="p-4 bg-white border border-slate-200 rounded-2xl shadow-xs space-y-3.5">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div>
                <h4 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                  <UserX className="w-4 h-4 text-rose-600" />
                  <span>Negative Exit Intent & Unsubscribe Handoff</span>
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  Safely detect when leads ask to stop or unsubscribe to prevent spam reports.
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.exitIntent?.enabled ?? true}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      exitIntent: {
                        ...config.exitIntent,
                        enabled: e.target.checked,
                        keywords: config.exitIntent?.keywords || ['stop', 'unsubscribe', 'not interested', 'remove me', 'leave me alone', 'cancel'],
                        exitMessage: config.exitIntent?.exitMessage || 'Understood! I will make sure our team does not reach out again. Wishing you all the best!',
                      },
                    })
                  }
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-rose-600"></div>
              </label>
            </div>

            {config.exitIntent?.enabled !== false && (
              <div className="space-y-3">
                {/* Trigger Keywords */}
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-700 block mb-1">
                    Exit Trigger Keywords
                  </label>
                  <div className="flex flex-wrap gap-1.5 mb-2">
                    {(config.exitIntent?.keywords || ['stop', 'unsubscribe', 'not interested', 'remove me', 'leave me alone', 'cancel']).map((kw: string) => (
                      <span
                        key={kw}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200"
                      >
                        {kw}
                        <button
                          type="button"
                          onClick={() => {
                            const list = (config.exitIntent?.keywords || ['stop', 'unsubscribe', 'not interested', 'remove me', 'leave me alone', 'cancel']).filter((k) => k !== kw);
                            setConfig({
                              ...config,
                              exitIntent: { ...config.exitIntent, keywords: list },
                            });
                          }}
                          className="hover:text-rose-900 cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newExitKeyword}
                      onChange={(e) => setNewExitKeyword(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && newExitKeyword.trim()) {
                          e.preventDefault();
                          const list = [...(config.exitIntent?.keywords || ['stop', 'unsubscribe', 'not interested', 'remove me', 'leave me alone', 'cancel']), newExitKeyword.trim()];
                          setConfig({
                            ...config,
                            exitIntent: { ...config.exitIntent, keywords: Array.from(new Set(list)) },
                          });
                          setNewExitKeyword('');
                        }
                      }}
                      placeholder="Type keyword and press Enter..."
                      className="text-xs p-2 rounded-xl border border-slate-200 flex-1"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (newExitKeyword.trim()) {
                          const list = [...(config.exitIntent?.keywords || ['stop', 'unsubscribe', 'not interested', 'remove me', 'leave me alone', 'cancel']), newExitKeyword.trim()];
                          setConfig({
                            ...config,
                            exitIntent: { ...config.exitIntent, keywords: Array.from(new Set(list)) },
                          });
                          setNewExitKeyword('');
                        }
                      }}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold cursor-pointer"
                    >
                      Add
                    </button>
                  </div>
                </div>

                {/* Semantic Prompt */}
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-700 block mb-1">
                    Semantic AI Evaluation Prompt (Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={config.exitIntent?.semanticPrompt || ''}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        exitIntent: { ...config.exitIntent, semanticPrompt: e.target.value },
                      })
                    }
                    placeholder="If the prospect indicates they already purchased from a competitor, have zero interest, or ask to cease messaging, treat as negative exit intent..."
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-200 leading-relaxed"
                  />
                </div>

                {/* Exit Message */}
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-700 block mb-1">
                    Polite Sign-off Message
                  </label>
                  <input
                    type="text"
                    value={config.exitIntent?.exitMessage || 'Understood! I will make sure our team does not reach out again. Wishing you all the best!'}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        exitIntent: { ...config.exitIntent, exitMessage: e.target.value },
                      })
                    }
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-200"
                  />
                </div>

                {/* Target Stage & Tag Selectors */}
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div>
                    <label className="text-[11px] font-bold uppercase tracking-wider text-slate-700 block mb-1">
                      Move Lead to Stage
                    </label>
                    <select
                      value={config.exitIntent?.targetStage || 'Lost / Unsubscribed'}
                      onChange={(e) =>
                        setConfig({
                          ...config,
                          exitIntent: { ...config.exitIntent, targetStage: e.target.value },
                        })
                      }
                      className="w-full text-xs p-2 rounded-xl border border-slate-200 bg-white"
                    >
                      <option value="Lost / Unsubscribed">Lost / Unsubscribed</option>
                      {availableCompanyStatuses.map((st) => (
                        <option key={st} value={st}>{st}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] font-bold uppercase tracking-wider text-slate-700 block mb-1">
                      Apply Tag
                    </label>
                    <select
                      value={config.exitIntent?.targetTags?.[0] || 'unsubscribed'}
                      onChange={(e) =>
                        setConfig({
                          ...config,
                          exitIntent: { ...config.exitIntent, targetTags: [e.target.value] },
                        })
                      }
                      className="w-full text-xs p-2 rounded-xl border border-slate-200 bg-white"
                    >
                      <option value="unsubscribed">unsubscribed</option>
                      <option value="do-not-contact">do-not-contact</option>
                      {availableCompanyTags.map((tg) => (
                        <option key={tg} value={tg}>{tg}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-xl text-[11px] text-rose-800 font-medium">
                  <strong>Safety Action:</strong> Automatically stops AI, moves custody to Human, cancels all pending follow-ups, and routes through the canvas Exit handle.
                </div>
              </div>
            )}
          </div>

          {/* VIP High-Value Intent Card */}
          <div className="p-4 bg-white border border-slate-200 rounded-2xl shadow-xs space-y-3.5">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div>
                <h4 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                  <Crown className="w-4 h-4 text-amber-500" />
                  <span>VIP High-Value Intent & Escalation</span>
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  Detect high-budget buyers, enterprise inquiries, and wholesale requests for instant closing.
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.vipEscalation?.enabled ?? true}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      vipEscalation: {
                        ...config.vipEscalation,
                        enabled: e.target.checked,
                        keywords: config.vipEscalation?.keywords || ['budget > 5000', 'wire transfer', 'send invoice', 'enterprise', 'contract', 'founder call', 'wholesale'],
                        bridgeMessage: config.vipEscalation?.bridgeMessage || 'Fantastic! For a custom enterprise agreement, I am connecting you directly with our founder right now.',
                      },
                    })
                  }
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-amber-500"></div>
              </label>
            </div>

            {config.vipEscalation?.enabled !== false && (
              <div className="space-y-3">
                {/* Trigger Keywords */}
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-700 block mb-1">
                    VIP Trigger Keywords
                  </label>
                  <div className="flex flex-wrap gap-1.5 mb-2">
                    {(config.vipEscalation?.keywords || ['budget > 5000', 'wire transfer', 'send invoice', 'enterprise', 'contract', 'founder call', 'wholesale']).map((kw: string) => (
                      <span
                        key={kw}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200"
                      >
                        {kw}
                        <button
                          type="button"
                          onClick={() => {
                            const list = (config.vipEscalation?.keywords || ['budget > 5000', 'wire transfer', 'send invoice', 'enterprise', 'contract', 'founder call', 'wholesale']).filter((k) => k !== kw);
                            setConfig({
                              ...config,
                              vipEscalation: { ...config.vipEscalation, keywords: list },
                            });
                          }}
                          className="hover:text-amber-950 cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newVipKeyword}
                      onChange={(e) => setNewVipKeyword(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && newVipKeyword.trim()) {
                          e.preventDefault();
                          const list = [...(config.vipEscalation?.keywords || ['budget > 5000', 'wire transfer', 'send invoice', 'enterprise', 'contract', 'founder call', 'wholesale']), newVipKeyword.trim()];
                          setConfig({
                            ...config,
                            vipEscalation: { ...config.vipEscalation, keywords: Array.from(new Set(list)) },
                          });
                          setNewVipKeyword('');
                        }
                      }}
                      placeholder="Type keyword and press Enter..."
                      className="text-xs p-2 rounded-xl border border-slate-200 flex-1"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (newVipKeyword.trim()) {
                          const list = [...(config.vipEscalation?.keywords || ['budget > 5000', 'wire transfer', 'send invoice', 'enterprise', 'contract', 'founder call', 'wholesale']), newVipKeyword.trim()];
                          setConfig({
                            ...config,
                            vipEscalation: { ...config.vipEscalation, keywords: Array.from(new Set(list)) },
                          });
                          setNewVipKeyword('');
                        }
                      }}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold cursor-pointer"
                    >
                      Add
                    </button>
                  </div>
                </div>

                {/* Semantic Prompt */}
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-700 block mb-1">
                    Semantic AI Evaluation Prompt (Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={config.vipEscalation?.semanticPrompt || ''}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        vipEscalation: { ...config.vipEscalation, semanticPrompt: e.target.value },
                      })
                    }
                    placeholder="If the prospect indicates high budget, manages a team with more than 10 employees, or requests corporate contracts, treat as high-value VIP intent..."
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-200 leading-relaxed"
                  />
                </div>

                {/* Bridge Message */}
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-700 block mb-1">
                    Escalation Bridge Message
                  </label>
                  <input
                    type="text"
                    value={config.vipEscalation?.bridgeMessage || 'Fantastic! For a custom enterprise agreement, I am connecting you directly with our founder right now.'}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        vipEscalation: { ...config.vipEscalation, bridgeMessage: e.target.value },
                      })
                    }
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-200"
                  />
                </div>

                {/* Target Stage & Tag Selectors */}
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div>
                    <label className="text-[11px] font-bold uppercase tracking-wider text-slate-700 block mb-1">
                      Move Lead to Stage
                    </label>
                    <select
                      value={config.vipEscalation?.targetStage || 'VIP Escalated'}
                      onChange={(e) =>
                        setConfig({
                          ...config,
                          vipEscalation: { ...config.vipEscalation, targetStage: e.target.value },
                        })
                      }
                      className="w-full text-xs p-2 rounded-xl border border-slate-200 bg-white"
                    >
                      <option value="VIP Escalated">VIP Escalated</option>
                      {availableCompanyStatuses.map((st) => (
                        <option key={st} value={st}>{st}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] font-bold uppercase tracking-wider text-slate-700 block mb-1">
                      Apply Tag
                    </label>
                    <select
                      value={config.vipEscalation?.targetTags?.[0] || 'VIP'}
                      onChange={(e) =>
                        setConfig({
                          ...config,
                          vipEscalation: { ...config.vipEscalation, targetTags: [e.target.value] },
                        })
                      }
                      className="w-full text-xs p-2 rounded-xl border border-slate-200 bg-white"
                    >
                      <option value="VIP">VIP</option>
                      <option value="Hot Lead">Hot Lead</option>
                      {availableCompanyTags.map((tg) => (
                        <option key={tg} value={tg}>{tg}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="p-2.5 bg-amber-50 border border-amber-200 rounded-xl text-[11px] text-amber-900 font-medium">
                  <strong>Closer Alert:</strong> Triggers visual and audio alerts in Sales Chat and routes through the canvas VIP handle.
                </div>
              </div>
            )}
          </div>
        </div>
  );
}
