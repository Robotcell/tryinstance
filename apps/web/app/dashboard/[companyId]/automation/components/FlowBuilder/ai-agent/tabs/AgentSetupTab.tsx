"use client";

import React from "react";
import { Clock, Plus, Tag, Trash2 } from "lucide-react";
import { AiAgentNodeConfig, AiAgentFollowUpItem } from "@/lib/automation/ai-agent-types";
import { AiModelOverrideSelector } from "../../AiModelOverrideSelector";
import { DynamicRichAssetsAccordion } from "../sections/DynamicRichAssetsAccordion";
import { INDUSTRY_TEMPLATES, FOLLOW_UP_DELAY_OPTIONS } from "../constants";
import { EmailRoutingSelector } from "@/components/shared/EmailRoutingSelector";

interface AgentSetupTabProps {
  config: AiAgentNodeConfig;
  setConfig: (next: AiAgentNodeConfig) => void;
  availableCompanyTags: string[];
  availableCompanyStatuses: string[];
  audienceLists: Array<{ id: string; name: string; color: string; totalContacts: number }>;
  openAccordion: string | null;
  toggleAccordion: (section: string) => void;
  isUploading: string | null;
  uploadError: string | null;
  setUploadError: React.Dispatch<React.SetStateAction<string | null>>;
  handleFileUpload: (
    file: File,
    folder: string,
    uploadKey: string,
    onSuccess: (url: string) => void
  ) => Promise<void>;
}

export function AgentSetupTab({
  config,
  setConfig,
  availableCompanyTags,
  availableCompanyStatuses,
  audienceLists,
  openAccordion,
  toggleAccordion,
  isUploading,
  uploadError,
  setUploadError,
  handleFileUpload,
}: AgentSetupTabProps) {
  const [emailConnectors, setEmailConnectors] = React.useState<Array<{ id: string; name: string | null; providerKey: string; isDefault: boolean }>>([]);

  React.useEffect(() => {
    fetch("/api/email-connectors")
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => setEmailConnectors(Array.isArray(data) ? data : []))
      .catch(() => {});
  }, []);
  const replyDelay = config.replyDelaySeconds ?? 5;
  const adjustDelay = (delta: number) => {
    const next = Math.min(120, Math.max(1, replyDelay + delta));
    setConfig({ ...config, replyDelaySeconds: next });
  };

  const crmSync = config.crmSync || {};
  const followUps = config.followUps || { enabled: false, items: [] };
  const safetyCap = config.safetyCap || { enabled: false, maxMessages: 10 };
  const profileFields = config.profileContextFields || {
    username: true,
    fullName: true,
    bio: true,
    website: true,
    followerCount: true,
    accountType: true,
  };

  const insertToken = (token: string) => {
    const current = config.nodePrompt || "";
    setConfig({ ...config, nodePrompt: current ? `${current} ${token}` : token });
  };

  return (
    <div className="space-y-4">
        <div className="space-y-6">

          {/* 2. Industry Prompt Templates Toolbar */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                1-Click Industry Templates
              </label>
              <span className="text-[11px] text-slate-400">Click to fill</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {INDUSTRY_TEMPLATES.map((tmpl) => (
                <button
                  key={tmpl.id}
                  type="button"
                  onClick={() => setConfig({ ...config, nodePrompt: tmpl.prompt })}
                  className="px-2.5 py-1 bg-white hover:bg-violet-50 border border-slate-200 hover:border-violet-300 rounded-lg text-xs font-medium text-slate-700 hover:text-violet-700 transition-all cursor-pointer shadow-xs"
                >
                  ✨ {tmpl.label}
                </button>
              ))}
            </div>
          </div>

          {/* 3. Offer & Mission Prompt Textarea */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-800">
                What Should AI Sell in this Funnel?
              </label>
              <span
                className={`text-[11px] font-mono ${(config.nodePrompt || "").length > 4000
                  ? "text-red-600 font-bold"
                  : "text-slate-400"
                  }`}
              >
                {(config.nodePrompt || "").length} / 4000 chars
              </span>
            </div>
            <textarea
              value={config.nodePrompt || ""}
              onChange={(e) => setConfig({ ...config, nodePrompt: e.target.value })}
              rows={6}
              placeholder="e.g. You are selling our 12-Week High-Ticket Fitness Coaching program. Help the prospect understand how custom macros and private accountability solve plateaus. When they show interest, send the booking link to schedule a strategy call."
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-600 leading-relaxed text-slate-800"
            />

            {/* Quick Insert Helper Chips */}
            <div className="flex items-center gap-1.5 pt-0.5 flex-wrap">
              <span className="text-[11px] text-slate-400 font-medium">Insert:</span>
              {["{name}", "{username}"].map((token) => (
                <button
                  key={token}
                  type="button"
                  onClick={() => insertToken(token)}
                  className="px-2 py-0.5 bg-slate-100 hover:bg-violet-100 text-slate-600 hover:text-violet-700 text-xs rounded-md font-mono transition-colors cursor-pointer"
                >
                  + {token}
                </button>
              ))}
            </div>
          </div>

          {/* 4. Dynamic Context: Instagram Profile Metadata Injection */}
          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-slate-800">Include Instagram Profile Context</span>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Select metadata extracted from prospect profile at handoff:
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.profileContextEnabled !== false}
                  onChange={(e) =>
                    setConfig({ ...config, profileContextEnabled: e.target.checked })
                  }
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-stone-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-200 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-violet-600"></div>
              </label>
            </div>

            {config.profileContextEnabled !== false && (
              <div className="grid grid-cols-2 gap-2 pt-1 border-t border-slate-200/70">
                {[
                  { key: "username", label: "Username (@handle)" },
                  { key: "fullName", label: "Full Name" },
                  { key: "bio", label: "Bio Text" },
                  { key: "website", label: "Website URL" },
                  { key: "followerCount", label: "Follower Count" },
                  { key: "accountType", label: "Account Type" },
                ].map((f) => (
                  <label
                    key={f.key}
                    className="flex items-center gap-2 p-1.5 bg-white border border-slate-200 rounded-lg text-xs cursor-pointer hover:bg-violet-50/50"
                  >
                    <input
                      type="checkbox"
                      checked={profileFields[f.key as keyof typeof profileFields] !== false}
                      onChange={(e) =>
                        setConfig({
                          ...config,
                          profileContextFields: {
                            ...profileFields,
                            [f.key]: e.target.checked,
                          },
                        })
                      }
                      className="rounded text-violet-600 focus:ring-violet-500"
                    />
                    <span className="text-slate-700 text-[11px] font-medium truncate">
                      {f.label}
                    </span>
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* 5. Dynamic Rich Media & Sequential Asset Dispatch */}
          {/* 5. Dynamic Rich Media & Sequential Asset Dispatch */}
          <DynamicRichAssetsAccordion
            config={config}
            setConfig={setConfig}
            openAccordion={openAccordion}
            toggleAccordion={toggleAccordion}
            isUploading={isUploading}
            uploadError={uploadError}
            setUploadError={setUploadError}
            handleFileUpload={handleFileUpload}
          />
          {/* 6. CRM Tags & Pipeline Stages Synchronization */}
          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
            <div className="flex items-center gap-2">
              <Tag className="w-4 h-4 text-violet-600" />
              <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                CRM Synchronization
              </span>
            </div>

            {/* Auto-Assign Tags */}
            <div className="p-3 bg-white rounded-xl border border-slate-200/80 space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-slate-800">Auto-Assign CRM Tags</span>
                  <p className="text-[11px] text-slate-500">Assigns tags based on expressed intent.</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={!!crmSync.enableTags}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        crmSync: { ...crmSync, enableTags: e.target.checked },
                      })
                    }
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-stone-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-200 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-violet-600"></div>
                </label>
              </div>

              {crmSync.enableTags && (
                <div className="pt-2 border-t border-slate-100 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-600 font-medium">Tagging Mode:</span>
                    <button
                      type="button"
                      onClick={() =>
                        setConfig({
                          ...config,
                          crmSync: {
                            ...crmSync,
                            autoTagMode: crmSync.autoTagMode === false ? true : false,
                          },
                        })
                      }
                      className="text-violet-600 hover:text-violet-800 font-semibold cursor-pointer"
                    >
                      {crmSync.autoTagMode === false ? "Manual Select" : "All Company Tags (Auto)"}
                    </button>
                  </div>

                  {crmSync.autoTagMode === false && (
                    <div className="space-y-1.5 max-h-32 overflow-y-auto pr-1">
                      {availableCompanyTags.length > 0 ? (
                        availableCompanyTags.map((tag) => {
                          const isChecked = (crmSync.selectedTags || []).includes(tag);
                          return (
                            <label
                              key={tag}
                              className="flex items-center gap-2 p-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs cursor-pointer hover:bg-violet-50/50"
                            >
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={(e) => {
                                  const current = crmSync.selectedTags || [];
                                  const updated = e.target.checked
                                    ? [...current, tag]
                                    : current.filter((t) => t !== tag);
                                  setConfig({
                                    ...config,
                                    crmSync: { ...crmSync, selectedTags: updated },
                                  });
                                }}
                                className="rounded text-violet-600 focus:ring-violet-500"
                              />
                              <span className="text-slate-700 font-medium text-[11px]">{tag}</span>
                            </label>
                          );
                        })
                      ) : (
                        <p className="text-[11px] text-slate-400 italic">No tags configured in settings.</p>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Auto-Update Pipeline Stage */}
            <div className="p-3 bg-white rounded-xl border border-slate-200/80 space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-slate-800">Auto-Update Pipeline Stage</span>
                  <p className="text-[11px] text-slate-500">Advances stage in CRM automatically.</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={!!crmSync.enablePipeline}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        crmSync: { ...crmSync, enablePipeline: e.target.checked },
                      })
                    }
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-stone-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-200 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-violet-600"></div>
                </label>
              </div>

              {crmSync.enablePipeline && (
                <div className="pt-2 border-t border-slate-100 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-600 font-medium">Pipeline Mode:</span>
                    <button
                      type="button"
                      onClick={() =>
                        setConfig({
                          ...config,
                          crmSync: {
                            ...crmSync,
                            autoPipelineMode: crmSync.autoPipelineMode === false ? true : false,
                          },
                        })
                      }
                      className="text-violet-600 hover:text-violet-800 font-semibold cursor-pointer"
                    >
                      {crmSync.autoPipelineMode === false ? "Manual Select" : "All Pipeline Stages (Auto)"}
                    </button>
                  </div>

                  {crmSync.autoPipelineMode === false && (
                    <div className="space-y-1.5 max-h-32 overflow-y-auto pr-1">
                      {availableCompanyStatuses.length > 0 ? (
                        availableCompanyStatuses.map((st) => {
                          const isChecked = (crmSync.selectedStages || []).includes(st);
                          return (
                            <label
                              key={st}
                              className="flex items-center gap-2 p-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs cursor-pointer hover:bg-violet-50/50"
                            >
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={(e) => {
                                  const current = crmSync.selectedStages || [];
                                  const updated = e.target.checked
                                    ? [...current, st]
                                    : current.filter((s) => s !== st);
                                  setConfig({
                                    ...config,
                                    crmSync: { ...crmSync, selectedStages: updated },
                                  });
                                }}
                                className="rounded text-violet-600 focus:ring-violet-500"
                              />
                              <span className="text-slate-700 font-medium text-[11px]">{st}</span>
                            </label>
                          );
                        })
                      ) : (
                        <p className="text-[11px] text-slate-400 italic">No pipeline stages found.</p>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* 7. Smart Inactivity Follow-Up Engine */}
          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-violet-600" />
                  <span className="text-xs font-bold text-slate-800">Inactivity Follow-Up Engine</span>
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Re-engages silent prospects (Max 5 nudges under 24 hours).
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={!!followUps.enabled}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      followUps: { ...followUps, enabled: e.target.checked },
                    })
                  }
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-stone-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-200 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-violet-600"></div>
              </label>
            </div>

            {followUps.enabled && (
              <div className="space-y-2.5 pt-2 border-t border-slate-200/80">
                {(followUps.items || []).map((fu, idx) => (
                  <div key={fu.id || idx} className="p-2.5 bg-white rounded-xl border border-slate-200 text-xs space-y-2 relative">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-800 text-[11px]">Follow-Up {idx + 1}</span>
                      <button
                        type="button"
                        onClick={() => {
                          const updated = (followUps.items || []).filter((_, i) => i !== idx);
                          setConfig({ ...config, followUps: { ...followUps, items: updated } });
                        }}
                        className="text-slate-400 hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[10px] text-slate-400 uppercase font-bold">Relative Delay</label>
                        <select
                          value={fu.delayHours}
                          onChange={(e) => {
                            const updated = [...(followUps.items || [])];
                            updated[idx].delayHours = parseFloat(e.target.value);
                            setConfig({ ...config, followUps: { ...followUps, items: updated } });
                          }}
                          className="w-full text-xs border border-slate-200 rounded px-2 py-1 bg-white focus:outline-none"
                        >
                          {FOLLOW_UP_DELAY_OPTIONS.map((opt) => (
                            <option key={opt.hours} value={opt.hours}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[10px] text-slate-400 uppercase font-bold">Generation Mode</label>
                        <select
                          value={fu.mode}
                          onChange={(e) => {
                            const updated = [...(followUps.items || [])];
                            updated[idx].mode = e.target.value as 'auto' | 'custom';
                            setConfig({ ...config, followUps: { ...followUps, items: updated } });
                          }}
                          className="w-full text-xs border border-slate-200 rounded px-2 py-1 bg-white focus:outline-none"
                        >
                          <option value="auto">Auto-Write with AI</option>
                          <option value="custom">Custom Guidance</option>
                        </select>
                      </div>
                    </div>

                    {fu.mode === "custom" && (
                      <div>
                        <input
                          type="text"
                          value={fu.guidance || ""}
                          onChange={(e) => {
                            const updated = [...(followUps.items || [])];
                            updated[idx].guidance = e.target.value;
                            setConfig({ ...config, followUps: { ...followUps, items: updated } });
                          }}
                          placeholder="e.g. Nudge them that only 2 spots remain for this cohort"
                          className="w-full text-xs border border-slate-200 rounded px-2 py-1 bg-white focus:outline-none focus:ring-1 focus:ring-violet-500"
                        />
                      </div>
                    )}
                  </div>
                ))}

                {(followUps.items || []).length < 5 && (
                  <button
                    type="button"
                    onClick={() => {
                      const current = followUps.items || [];
                      const defaultDelays = [3, 7, 14, 21, 23.83];
                      const nextDelay = defaultDelays[current.length] || 4;
                      const newItem: AiAgentFollowUpItem = {
                        id: `fu_${Date.now()}`,
                        delayHours: nextDelay,
                        mode: "auto",
                      };
                      setConfig({
                        ...config,
                        followUps: { ...followUps, items: [...current, newItem] },
                      });
                    }}
                    className="w-full py-1.5 border border-dashed border-slate-300 hover:border-violet-400 text-xs text-slate-600 hover:text-violet-700 rounded-lg flex items-center justify-center gap-1 bg-white cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Follow-up Step ({(followUps.items || []).length}/5)</span>
                  </button>
                )}

                <div className="p-2 bg-amber-50 border border-amber-200/80 rounded-xl text-[11px] text-amber-800 leading-snug">
                  Meta Compliance: All follow-ups cancel immediately the moment the prospect replies or a team member messages.
                </div>
              </div>
            )}
          </div>

          {/* 8. Safety Message Cap & Closer Handoff */}
          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-slate-800">Safety Message Cap</span>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Hands off to a human closer when cap is reached.
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={!!safetyCap.enabled}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      safetyCap: { ...safetyCap, enabled: e.target.checked },
                    })
                  }
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-stone-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-200 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-violet-600"></div>
              </label>
            </div>

            {safetyCap.enabled && (
              <div className="pt-2 border-t border-slate-200/80 flex items-center justify-between">
                <span className="text-xs text-slate-700 font-medium">Maximum AI Messages:</span>
                <div className="flex items-center gap-1.5">
                  <input
                    type="number"
                    min={1}
                    max={50}
                    value={safetyCap.maxMessages || 10}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        safetyCap: {
                          ...safetyCap,
                          maxMessages: parseInt(e.target.value, 10) || 10,
                        },
                      })
                    }
                    className="w-16 rounded-lg border border-slate-200 px-2 py-1 text-center text-xs font-bold"
                  />
                  <span className="text-xs text-slate-500">messages</span>
                </div>
              </div>
            )}
          </div>

          {/* 9. Contact Capture */}
          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl space-y-2">
            <span className="text-xs font-bold text-slate-800">Contact Capture Policy</span>
            <p className="text-[11px] text-slate-500">
              Instructs the AI to organically ask for contact credentials:
            </p>
            <div className="grid grid-cols-2 gap-2 pt-1">
              {[
                { value: "both", label: "Both Email & Phone" },
                { value: "email", label: "Email Only" },
                { value: "phone", label: "Phone Only" },
                { value: "off", label: "Off (Do Not Ask)" },
              ].map((opt) => (
                <label
                  key={opt.value}
                  className={`flex items-center gap-2 p-2 rounded-xl border text-xs cursor-pointer transition-all ${(config.contactCapture || "both") === opt.value
                    ? "bg-violet-50 border-violet-300 text-violet-900 font-bold"
                    : "bg-white border-slate-200 text-slate-700 hover:bg-slate-100"
                    }`}
                >
                  <input
                    type="radio"
                    name="contactCapture"
                    value={opt.value}
                    checked={(config.contactCapture || "both") === opt.value}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        contactCapture: e.target.value as 'both' | 'email' | 'phone' | 'off',
                      })
                    }
                    className="text-violet-600 focus:ring-violet-500"
                  />
                  <span className="text-[11px] truncate">{opt.label}</span>
                </label>
              ))}
            </div>

            {/* Target Audience List & Email Provider Routing */}
            {config.contactCapture && config.contactCapture !== 'off' && (
              <div className="pt-2 border-t border-slate-200/80">
                <EmailRoutingSelector
                  value={{
                    targetAudienceListId: config.targetAudienceListId || null,
                    emailConnectorId: (config as any).emailConnectorId || null,
                    targetProviderListId: (config as any).targetProviderListId || null,
                  }}
                  onChange={(patch) =>
                    setConfig({
                      ...config,
                      ...(patch.targetAudienceListId !== undefined
                        ? { targetAudienceListId: patch.targetAudienceListId || undefined }
                        : {}),
                      ...(patch.emailConnectorId !== undefined
                        ? { emailConnectorId: patch.emailConnectorId || undefined }
                        : {}),
                      ...(patch.targetProviderListId !== undefined
                        ? { targetProviderListId: patch.targetProviderListId || undefined }
                        : {}),
                    } as any)
                  }
                  title="Lead Capture & Email Routing"
                  description="Route captured contact info to your chosen local audience list and external email marketing provider."
                  compact
                />
              </div>
            )}
          </div>

          {/* 10. Human Typing Delay & Anti-Spam Cadence */}
          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl space-y-2">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-slate-800">Human Typing Delay</span>
                <p className="text-[11px] text-slate-500">
                  Randomized jitter (+/- 2s) to protect against Meta spam detection.
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => adjustDelay(-1)}
                  disabled={replyDelay <= 1}
                  className="cursor-pointer rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-bold hover:bg-slate-100 disabled:opacity-40"
                >
                  −
                </button>
                <span className="w-10 text-center font-mono font-bold text-xs text-slate-900">
                  {replyDelay}s
                </span>
                <button
                  type="button"
                  onClick={() => adjustDelay(1)}
                  disabled={replyDelay >= 120}
                  className="cursor-pointer rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-bold hover:bg-slate-100 disabled:opacity-40"
                >
                  +
                </button>
              </div>
            </div>
          </div>

          {/* 11. AI Model Routing & Fallback Override */}
          <AiModelOverrideSelector
            overrideEnabled={!!config.overrideAiRouting}
            providerKey={config.overrideProviderKey || "groq"}
            modelId={config.overrideModelId || ""}
            fallbackProviderKey={config.fallbackProviderKey || ""}
            fallbackModelId={config.fallbackModelId || ""}
            onChange={(updates) =>
              setConfig({
                ...config,
                overrideAiRouting: updates.overrideAiRouting,
                overrideProviderKey: updates.overrideProviderKey,
                overrideModelId: updates.overrideModelId,
                fallbackProviderKey: updates.fallbackProviderKey,
                fallbackModelId: updates.fallbackModelId,
              })
            }
          />
        </div>
    </div>
  );
}
