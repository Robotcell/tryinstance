"use client";

import React from "react";
import {
  RotateCcw,
  ShieldCheck,
  Bot,
  Clock,
  Plus,
  ShieldAlert,
  Sparkles,
  Trash2,
} from "lucide-react";
import { toast } from "@/lib/toast";
import { AiAgentFollowUpItem } from "@/lib/automation/ai-agent-types";
import {
  INDUSTRY_TEMPLATES,
  DEFAULT_SALES_PROMPT,
  FOLLOW_UP_DELAY_OPTIONS,
} from "../constants";
import { EmailRoutingSelector } from "@/components/shared/EmailRoutingSelector";

export interface ProfileContextState {
  enabled: boolean;
  includeUsername: boolean;
  includeFullName: boolean;
  includeBio: boolean;
  includeWebsite: boolean;
  includeFollowers: boolean;
  includeAccountType: boolean;
}

export interface PromptVoiceTabProps {
  salesPrompt: string;
  setSalesPrompt: React.Dispatch<React.SetStateAction<string>>;
  profileContext: ProfileContextState;
  setProfileContext: React.Dispatch<React.SetStateAction<ProfileContextState>>;
  followUpSequence: {
    enabled: boolean;
    steps: AiAgentFollowUpItem[];
  };
  setFollowUpSequence: React.Dispatch<
    React.SetStateAction<{
      enabled: boolean;
      steps: AiAgentFollowUpItem[];
    }>
  >;
  safetyMessageCap: number;
  setSafetyMessageCap: React.Dispatch<React.SetStateAction<number>>;
  contactCapturePolicy: "BOTH" | "EMAIL" | "PHONE" | "OFF";
  setContactCapturePolicy: React.Dispatch<
    React.SetStateAction<"BOTH" | "EMAIL" | "PHONE" | "OFF">
  >;
  availableAudienceLists: Array<{ id: string; name: string }>;
  targetAudienceListId: string | null;
  setTargetAudienceListId: React.Dispatch<React.SetStateAction<string | null>>;
  emailConnectorId?: string | null;
  setEmailConnectorId?: React.Dispatch<React.SetStateAction<string | null>>;
  targetProviderListId?: string | null;
  setTargetProviderListId?: React.Dispatch<React.SetStateAction<string | null>>;
}

export function PromptVoiceTab({
  salesPrompt,
  setSalesPrompt,
  profileContext,
  setProfileContext,
  followUpSequence,
  setFollowUpSequence,
  safetyMessageCap,
  setSafetyMessageCap,
  contactCapturePolicy,
  setContactCapturePolicy,
  availableAudienceLists,
  targetAudienceListId,
  setTargetAudienceListId,
  emailConnectorId,
  setEmailConnectorId,
  targetProviderListId,
  setTargetProviderListId,
}: PromptVoiceTabProps) {
  const charCount = salesPrompt.length;
  const isOptimalLength = charCount >= 500 && charCount <= 2500;

  return (
    <div className="space-y-6">
          {/* 1. Industry Templates Toolbar */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                1-Click Industry Templates Toolbar
              </label>
              <button
                type="button"
                onClick={() => setSalesPrompt(DEFAULT_SALES_PROMPT)}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-blue-600 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset to Default Template</span>
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5 p-2 bg-slate-50 rounded-2xl border border-slate-200/80">
              {INDUSTRY_TEMPLATES.map((tmpl) => (
                <button
                  key={tmpl.id}
                  type="button"
                  onClick={() => {
                    setSalesPrompt(tmpl.prompt);
                    toast.success("Template Loaded", `Loaded "${tmpl.label}" sales guidelines.`);
                  }}
                  className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-white hover:bg-blue-50 text-slate-700 hover:text-blue-700 border border-slate-200 shadow-2xs transition-all cursor-pointer"
                >
                  {tmpl.label}
                </button>
              ))}
            </div>
          </div>

          {/* 2. Master Sales Prompt Textarea */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label
                htmlFor="salesPromptInput"
                className="block text-xs font-bold uppercase tracking-wider text-slate-700"
              >
                Master Sales Prompt Guidelines
              </label>
              <div className="flex items-center gap-2">
                <span
                  className={`text-xs font-mono font-bold ${charCount > 4000
                    ? "text-red-600"
                    : isOptimalLength
                      ? "text-emerald-600"
                      : "text-slate-500"
                    }`}
                >
                  {charCount} / 4000 chars
                </span>
                <span className="text-[10px] text-slate-400 hidden sm:inline">
                  (Recommended: 500-2,500)
                </span>
              </div>
            </div>

            <textarea
              id="salesPromptInput"
              rows={10}
              value={salesPrompt}
              onChange={(e) => setSalesPrompt(e.target.value)}
              className="w-full rounded-2xl border border-slate-200 bg-white p-4 text-xs sm:text-sm text-slate-900 shadow-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 placeholder-slate-400 transition-all leading-relaxed font-sans"
              placeholder="Define your agent's persona, qualifying questions, and tone..."
            />

            {/* Dynamic Tokens Quick Chips */}
            <div className="flex items-center gap-1.5 flex-wrap pt-1">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Available Tokens:
              </span>
              {["{name}", "{username}"].map((token) => (
                <button
                  key={token}
                  type="button"
                  onClick={() => setSalesPrompt((prev) => `${prev} ${token}`)}
                  className="px-2 py-0.5 rounded-md bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-xs font-mono font-semibold transition-colors cursor-pointer"
                  title={`Click to append ${token}`}
                >
                  {token}
                </button>
              ))}
            </div>
          </div>

          {/* Best Practice Guidelines Banner */}
          <div className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-700">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              <span>Core Formatting Guardrails (Built-in)</span>
            </div>
            <ul className="text-xs text-slate-500 space-y-1 list-disc list-inside">
              <li>Messages are automatically throttled under 200 characters per text bubble for authentic pacing.</li>
              <li>Never uses markdown bolding, italics, or bullet points in Instagram DMs.</li>
              <li>Anti-bot stance: Always responds as a real human team member. If asked "Are you a bot?", replies casually.</li>
              <li>Consultative discovery: Asks only one diagnostic question at a time.</li>
            </ul>
          </div>

          {/* 3. Dynamic Context: Instagram Profile Metadata */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 space-y-4 shadow-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-sm font-bold text-slate-900 tracking-tight">
                  Instagram Profile Metadata Context
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Select which profile attributes are automatically extracted and supplied to the AI.
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={profileContext.enabled}
                  onChange={(e) =>
                    setProfileContext((prev) => ({ ...prev, enabled: e.target.checked }))
                  }
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>

            {profileContext.enabled && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-1">
                {[
                  { id: "includeUsername", label: "Username (@handle)" },
                  { id: "includeFullName", label: "Full Name" },
                  { id: "includeBio", label: "Bio Text" },
                  { id: "includeWebsite", label: "Website URL" },
                  { id: "includeFollowers", label: "Follower Count" },
                  { id: "includeAccountType", label: "Account Type (Business/Personal)" },
                ].map((f) => (
                  <label
                    key={f.id}
                    className="flex items-center gap-2 p-2.5 rounded-xl border border-slate-100 bg-slate-50/50 hover:bg-slate-50 cursor-pointer text-xs font-semibold text-slate-700 transition-colors"
                  >
                    <input
                      type="checkbox"
                      checked={(profileContext as any)[f.id] ?? true}
                      onChange={(e) =>
                        setProfileContext((prev) => ({
                          ...prev,
                          [f.id]: e.target.checked,
                        }))
                      }
                      className="rounded text-blue-600 focus:ring-blue-500 w-4 h-4 border-slate-300"
                    />
                    <span>{f.label}</span>
                  </label>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 space-y-4 shadow-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-sm font-bold text-slate-900 tracking-tight">
                  Global Inactivity Follow-Up Defaults (Max 5 Under 24h)
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Automated follow-up nudges sent when leads go quiet, strictly adhering to Meta's 24-hour window.
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={followUpSequence.enabled}
                  onChange={(e) =>
                    setFollowUpSequence((prev) => ({ ...prev, enabled: e.target.checked }))
                  }
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>

            {followUpSequence.enabled && (
              <div className="space-y-3 pt-1">
                {/* Meta 24-Hour Messaging Window Compliance Notice */}
                {(() => {
                  const cumHours = (followUpSequence.steps || []).reduce((sum, s) => sum + (Number(s.delayHours) || 0), 0);
                  const isCompliant = cumHours <= 24;
                  return (
                    <div
                      className={`p-3 rounded-xl border text-xs flex items-center justify-between ${isCompliant
                          ? "bg-emerald-50/70 border-emerald-200 text-emerald-800"
                          : "bg-amber-50/80 border-amber-300 text-amber-900"
                        }`}
                    >
                      <div className="flex items-center gap-2">
                        <Clock className={`w-4 h-4 shrink-0 ${isCompliant ? "text-emerald-600" : "text-amber-600"}`} />
                        <div>
                          <span className="font-bold">
                            {isCompliant
                              ? "Meta 24-Hour Messaging Window: Fully Compliant"
                              : "Warning: Exceeds Meta 24-Hour DM Window"}
                          </span>
                          <p className="text-[11px] opacity-80 mt-0.5">
                            Cumulative follow-up cadence spans {cumHours} hour{cumHours === 1 ? "" : "s"}.
                            {isCompliant
                              ? " All steps execute within Instagram direct message policy limits."
                              : " Steps scheduled after 24h will be held until customer re-engages."}
                          </p>
                        </div>
                      </div>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${isCompliant ? "bg-emerald-200/80 text-emerald-900" : "bg-amber-200/80 text-amber-950"
                        }`}>
                        {cumHours}h Total
                      </span>
                    </div>
                  );
                })()}
                {followUpSequence.steps.map((step, idx) => {
                  const isAuto = step.mode !== "custom";
                  return (
                    <div key={idx} className="p-3.5 rounded-xl border border-slate-200/80 bg-slate-50/50 space-y-3 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-800 flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-blue-600" />
                          <span>Follow-Up Step #{idx + 1}</span>
                        </span>
                        <div className="flex items-center gap-2">
                          <select
                            value={step.delayHours}
                            onChange={(e) => {
                              const val = parseFloat(e.target.value);
                              setFollowUpSequence((prev) => {
                                const next = [...prev.steps];
                                next[idx] = { ...next[idx], delayHours: val };
                                return { ...prev, steps: next };
                              });
                            }}
                            className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-xs font-semibold cursor-pointer"
                          >
                            {FOLLOW_UP_DELAY_OPTIONS.map((opt) => (
                              <option key={opt.hours} value={opt.hours}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            onClick={() =>
                              setFollowUpSequence((prev) => ({
                                ...prev,
                                steps: prev.steps.filter((_, i) => i !== idx),
                              }))
                            }
                            className="text-slate-400 hover:text-red-600 p-1 cursor-pointer transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Auto-generate with AI toggle */}
                      <div className="flex items-center justify-between pt-2 border-t border-slate-200/60">
                        <div className="flex items-center gap-1.5">
                          <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                          <span className="font-semibold text-slate-700">Auto-generate with AI</span>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={isAuto}
                            onChange={(e) => {
                              const checked = e.target.checked;
                              setFollowUpSequence((prev) => {
                                const next = [...prev.steps];
                                next[idx] = {
                                  ...next[idx],
                                  mode: checked ? "auto" : "custom",
                                };
                                return { ...prev, steps: next };
                              });
                            }}
                            className="sr-only peer"
                          />
                          <div className="w-8 h-4 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-blue-600"></div>
                        </label>
                      </div>

                      {/* Mode-specific content */}
                      {isAuto ? (
                        <div className="space-y-2">
                          <div className="flex items-start gap-2 p-2 rounded-lg bg-blue-50/70 border border-blue-100 text-[11px] text-blue-800">
                            <Bot className="w-4 h-4 text-blue-600 mt-0.5 shrink-0" />
                            <span>
                              AI will analyze the live conversation context at trigger time to compose a natural follow-up.
                            </span>
                          </div>
                          <div>
                            <label className="block text-[11px] font-medium text-slate-600 mb-1">
                              Custom guidance / instructions for AI (optional)
                            </label>
                            <textarea
                              rows={2}
                              value={step.guidance || ""}
                              onChange={(e) => {
                                const val = e.target.value;
                                setFollowUpSequence((prev) => {
                                  const next = [...prev.steps];
                                  next[idx] = { ...next[idx], guidance: val };
                                  return { ...prev, steps: next };
                                });
                              }}
                              placeholder="Optional instructions for AI..."
                              className="w-full text-xs p-2.5 rounded-lg border border-slate-200 bg-white focus:ring-2 focus:ring-blue-500/20"
                            />
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-1">
                          <div className="flex items-center justify-between">
                            <label className="block text-[11px] font-semibold text-slate-700">Exact Message</label>
                            <span className="text-[10px] text-slate-400">Supports &#123;name&#125; and &#123;username&#125;</span>
                          </div>
                          <textarea
                            rows={3}
                            value={step.message || ""}
                            onChange={(e) => {
                              const val = e.target.value;
                              setFollowUpSequence((prev) => {
                                const next = [...prev.steps];
                                next[idx] = { ...next[idx], message: val };
                                return { ...prev, steps: next };
                              });
                            }}
                            placeholder="Type the exact message to send to the lead..."
                            className="w-full text-xs p-2.5 rounded-lg border border-slate-200 bg-white focus:ring-2 focus:ring-blue-500/20"
                          />
                        </div>
                      )}
                    </div>
                  );
                })}

                {followUpSequence.steps.length < 5 && (
                  <button
                    type="button"
                    onClick={() =>
                      setFollowUpSequence((prev) => ({
                        ...prev,
                        steps: [
                          ...prev.steps,
                          {
                            id: `step-${Date.now()}`,
                            delayHours: Math.min(22, (prev.steps[prev.steps.length - 1]?.delayHours || 4) + 6),
                            mode: "auto",
                          },
                        ],
                      }))
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Follow-up Step ({followUpSequence.steps.length}/5)</span>
                  </button>
                )}
              </div>
            )}
          </div>

          {/* 6. Safety Cap & Contact Capture Policy */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Safety Cap */}
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 space-y-3 shadow-xs">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-amber-600" />
                <h3 className="text-sm font-bold text-slate-900 tracking-tight">
                  Safety Message Cap
                </h3>
              </div>
              <p className="text-xs text-slate-500">
                Pause AI and hand off to a human closer if conversation exceeds maximum messages.
              </p>
              <div className="flex items-center gap-3 pt-1">
                <input
                  type="number"
                  min={1}
                  max={50}
                  value={safetyMessageCap}
                  onChange={(e) => setSafetyMessageCap(parseInt(e.target.value, 10) || 20)}
                  className="w-24 p-2 rounded-xl border border-slate-200 text-xs font-bold text-center"
                />
                <span className="text-xs text-slate-600 font-medium">max AI replies & follow-ups</span>
              </div>
            </div>

            {/* Contact Capture Policy */}
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 space-y-3 shadow-xs">
              <h3 className="text-sm font-bold text-slate-900 tracking-tight">
                Contact Capture Policy
              </h3>
              <p className="text-xs text-slate-500">
                Require contact information before sharing booking links or checkout URLs.
              </p>
              <div className="grid grid-cols-2 gap-2 pt-1 text-xs">
                {[
                  { id: "BOTH", label: "Email & Phone" },
                  { id: "EMAIL", label: "Email Only" },
                  { id: "PHONE", label: "Phone Only" },
                  { id: "OFF", label: "Off (No Requirement)" },
                ].map((opt) => (
                  <label
                    key={opt.id}
                    className={`flex items-center gap-2 p-2 rounded-xl border cursor-pointer font-semibold transition-all ${contactCapturePolicy === opt.id
                      ? "bg-blue-50 border-blue-300 text-blue-900"
                      : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                      }`}
                  >
                    <input
                      type="radio"
                      name="contactPolicy"
                      value={opt.id}
                      checked={contactCapturePolicy === opt.id}
                      onChange={() => setContactCapturePolicy(opt.id as any)}
                      className="text-blue-600 focus:ring-blue-500"
                    />
                    <span>{opt.label}</span>
                  </label>
                ))}
              </div>

              {/* Email Marketing & Audience Routing */}
              {contactCapturePolicy !== "OFF" && (
                <div className="pt-2 border-t border-slate-100">
                  <EmailRoutingSelector
                    value={{
                      targetAudienceListId,
                      emailConnectorId,
                      targetProviderListId,
                    }}
                    onChange={(patch) => {
                      if (patch.targetAudienceListId !== undefined && setTargetAudienceListId) {
                        setTargetAudienceListId(patch.targetAudienceListId);
                      }
                      if (patch.emailConnectorId !== undefined && setEmailConnectorId) {
                        setEmailConnectorId(patch.emailConnectorId);
                      }
                      if (patch.targetProviderListId !== undefined && setTargetProviderListId) {
                        setTargetProviderListId(patch.targetProviderListId);
                      }
                    }}
                    title="Sales Lead Email Routing"
                    description="Route captured contact info from sales chats to your chosen local audience list and external email marketing provider."
                    compact
                  />
                </div>
              )}
            </div>
          </div>
    </div>
  );
}
