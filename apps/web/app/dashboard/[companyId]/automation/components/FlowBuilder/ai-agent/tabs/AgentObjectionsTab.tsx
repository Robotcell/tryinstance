"use client";

import React from "react";
import { ExternalLink, HelpCircle, Plus, Trash2 } from "lucide-react";
import { toast } from "@/lib/toast";
import {
  AiAgentNodeConfig,
  AiAgentObjectionItem,
} from "@/lib/automation/ai-agent-types";

interface AgentObjectionsTabProps {
  config: AiAgentNodeConfig;
  setConfig: (next: AiAgentNodeConfig) => void;
  newObjQuestion: string;
  setNewObjQuestion: React.Dispatch<React.SetStateAction<string>>;
  newObjAnswer: string;
  setNewObjAnswer: React.Dispatch<React.SetStateAction<string>>;
  newObjAngle: string;
  setNewObjAngle: React.Dispatch<React.SetStateAction<string>>;
  newObjAsset: string;
  setNewObjAsset: React.Dispatch<React.SetStateAction<string>>;
}

export function AgentObjectionsTab({
  config,
  setConfig,
  newObjQuestion,
  setNewObjQuestion,
  newObjAnswer,
  setNewObjAnswer,
  newObjAngle,
  setNewObjAngle,
  newObjAsset,
  setNewObjAsset,
}: AgentObjectionsTabProps) {
  return (
        <div className="space-y-4">
          <div className="p-4 bg-white border border-slate-200 rounded-2xl shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h4 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                  <HelpCircle className="w-4 h-4 text-violet-600" />
                  <span>Funnel Objection Playbook & FAQ Counter-Bank</span>
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  Pre-approved rebuttal copy and assets for offer-specific customer objections.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <label className="flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={config.objectionPlaybook?.inheritGlobal !== false}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        objectionPlaybook: {
                          ...config.objectionPlaybook,
                          inheritGlobal: e.target.checked,
                        },
                      })
                    }
                    className="rounded text-violet-600 focus:ring-violet-500 w-3.5 h-3.5"
                  />
                  <span>Inherit Global Playbook</span>
                </label>
              </div>
            </div>

            {/* Form to add FAQ / Objection */}
            <div className="p-3 bg-violet-50/60 border border-violet-200 rounded-xl space-y-3">
              <span className="text-xs font-bold text-violet-900 flex items-center gap-1">
                <Plus className="w-3.5 h-3.5" /> Add Funnel FAQ / Objection
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder="Inbound Question / Objection (e.g. Too expensive)"
                  value={newObjQuestion}
                  onChange={(e) => setNewObjQuestion(e.target.value)}
                  className="text-xs p-2.5 rounded-xl border border-slate-200 bg-white"
                />
                <input
                  type="text"
                  placeholder="Strategic Angle (e.g. Pivot to monthly cashflow)"
                  value={newObjAngle}
                  onChange={(e) => setNewObjAngle(e.target.value)}
                  className="text-xs p-2.5 rounded-xl border border-slate-200 bg-white"
                />
              </div>
              <textarea
                rows={2}
                placeholder="Approved Rebuttal Copy (e.g. We offer a 3-month split pay of $650/mo that locks in all bonuses...)"
                value={newObjAnswer}
                onChange={(e) => setNewObjAnswer(e.target.value)}
                className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-white"
              />
              <div className="flex gap-2">
                <input
                  type="url"
                  placeholder="Linked Asset URL (optional, e.g. https://buy.stripe.com/...)"
                  value={newObjAsset}
                  onChange={(e) => setNewObjAsset(e.target.value)}
                  className="text-xs p-2 rounded-xl border border-slate-200 bg-white flex-1"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!newObjQuestion.trim() || !newObjAnswer.trim()) {
                      toast.error("Missing required fields", "Please supply both the trigger question and approved answer.");
                      return;
                    }
                    const newItem: AiAgentObjectionItem = {
                      id: `obj-${Date.now()}`,
                      question: newObjQuestion.trim(),
                      answer: newObjAnswer.trim(),
                      strategicAngle: newObjAngle.trim() || undefined,
                      assetUrl: newObjAsset.trim() || undefined,
                    };
                    const existing = Array.isArray(config.objectionPlaybook?.items) ? config.objectionPlaybook.items : [];
                    setConfig({
                      ...config,
                      objectionPlaybook: {
                        ...config.objectionPlaybook,
                        items: [...existing, newItem],
                      },
                    });
                    setNewObjQuestion('');
                    setNewObjAnswer('');
                    setNewObjAngle('');
                    setNewObjAsset('');
                    toast.success("Objection Added", `Added rebuttal for "${newItem.question}".`);
                  }}
                  className="px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-xs font-bold transition-all cursor-pointer"
                >
                  Save Objection
                </button>
              </div>
            </div>

            {/* List of Configured Objections */}
            <div className="space-y-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
                Configured Funnel Objections ({(config.objectionPlaybook?.items || []).length})
              </span>
              {(config.objectionPlaybook?.items || []).length === 0 ? (
                <div className="p-4 rounded-xl border border-dashed border-slate-200 text-center text-xs text-slate-400">
                  No funnel-specific objections added yet. AI will rely on the global playbook.
                </div>
              ) : (
                <div className="space-y-2">
                  {config.objectionPlaybook!.items!.map((item) => (
                    <div
                      key={item.id}
                      className="p-3 rounded-xl border border-slate-200/90 bg-slate-50/50 flex items-start justify-between gap-3 text-xs"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900">"{item.question}"</span>
                          {item.strategicAngle && (
                            <span className="px-1.5 py-0.2 rounded-md bg-purple-50 text-purple-700 border border-purple-200 text-[10px] font-semibold">
                              {item.strategicAngle}
                            </span>
                          )}
                        </div>
                        <p className="text-slate-600 leading-relaxed">{item.answer}</p>
                        {item.assetUrl && (
                          <div className="flex items-center gap-1 text-[11px] text-blue-600">
                            <ExternalLink className="w-3 h-3" />
                            <a href={item.assetUrl} target="_blank" rel="noreferrer" className="underline truncate max-w-xs">
                              {item.assetUrl}
                            </a>
                          </div>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          const updated = (config.objectionPlaybook?.items || []).filter((i) => i.id !== item.id);
                          setConfig({
                            ...config,
                            objectionPlaybook: { ...config.objectionPlaybook, items: updated },
                          });
                        }}
                        className="text-slate-400 hover:text-red-600 p-1 rounded-md transition-colors cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
  );
}
