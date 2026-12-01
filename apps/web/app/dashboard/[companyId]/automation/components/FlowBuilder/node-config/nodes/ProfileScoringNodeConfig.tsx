"use client";

import { AiModelOverrideSelector } from "../../AiModelOverrideSelector";

interface ProfileScoringNodeConfigProps {
  config: Record<string, any>;
  setConfig: (config: any) => void;
  availableCompanyTags: string[];
  availableCompanyStatuses: string[];
}

export function ProfileScoringNodeConfig({
  config,
  setConfig,
  availableCompanyTags,
  availableCompanyStatuses,
}: ProfileScoringNodeConfigProps) {
  const threshold = typeof config.threshold === "number" ? config.threshold : 60;
        const currentFactors: string[] = Array.isArray(config.selectedFactors)
          ? config.selectedFactors
          : ["budget", "urgency", "authority", "businessFit", "timeline"];
        const selectedTags: string[] = Array.isArray(config.selectedTags) ? config.selectedTags : [];
        const selectedStages: string[] = Array.isArray(config.selectedStages) ? config.selectedStages : [];

        const industryTemplates: Array<{ id: string; label: string; prompt: string }> = [
          {
            id: "coaching",
            label: "Coaching & Consulting",
            prompt: "Evaluate if the lead has genuine personal or business transformation goals, shows willingness and budget to invest in 1-on-1 coaching, and is committed to taking action.",
          },
          {
            id: "agency",
            label: "Agency Services",
            prompt: "Evaluate if the lead runs an active business with existing clients or revenue, mentions bottlenecks in fulfillment or marketing, and has budget to outsource agency work.",
          },
          {
            id: "b2b",
            label: "B2B / SaaS / Enterprise",
            prompt: "Evaluate if the lead represents an established company, has authority as a decision-maker, expresses specific software or operational pain points, and has corporate budget.",
          },
          {
            id: "courses",
            label: "Online Courses & Education",
            prompt: "Evaluate if the lead is eager to learn a structured curriculum, has the time commitment for study, and matches our beginner-to-intermediate skill level.",
          },
          {
            id: "digital_products",
            label: "Digital Products & Templates",
            prompt: "Evaluate if the lead has an immediate need for our digital templates or resources, understands tool compatibility, and is ready to download and purchase now.",
          },
          {
            id: "ecommerce",
            label: "E-commerce & Physical Products",
            prompt: "Evaluate if the lead asks specific questions about product variants, sizing, or shipping, demonstrates strong purchase intent, and responds positively to special offers.",
          },
          {
            id: "creator_sponsorships",
            label: "Creator Collaborations & Sponsorships",
            prompt: "Evaluate if the brand or creator has niche alignment, provides clear campaign deliverables (reels, stories), and has a dedicated sponsor budget.",
          },
        ];

        return (
          <div className="space-y-5">
            {/* Header Banner */}
            <div className="p-3.5 bg-purple-50/80 border border-purple-200/80 rounded-xl space-y-1">
              <p className="text-xs font-bold text-purple-900 flex items-center gap-1.5">
                <span>🎯</span> AI Lead Qualification & Profile Scoring
              </p>
              <p className="text-xs text-purple-700 leading-relaxed">
                Evaluates recent chat replies against your custom criteria, assigns CRM tags, updates pipeline stages, and splits execution into <strong>Qualified</strong> and <strong>Unqualified</strong> branches.
              </p>
            </div>

            {/* Pro-Tip Note */}
            <div className="p-3 bg-amber-50/90 border border-amber-200/80 rounded-xl flex items-start gap-2.5">
              <span className="text-sm shrink-0 mt-0.5">💡</span>
              <div className="text-xs text-amber-900 leading-relaxed">
                <span className="font-semibold text-amber-950">Pro-Tip for Accurate Scoring:</span> Place this node after <strong>4 to 6 conversation exchanges</strong> (e.g., after greeting the lead, asking about their goals, and getting their reply). Having real chat history gives the AI the context needed to accurately score the lead.
              </div>
            </div>

            {/* Qualification Threshold */}
            <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-800">
                    Qualification Threshold
                  </label>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Leads scoring ≥ {threshold} take the <span className="text-emerald-600 font-semibold">Qualified</span> branch; below take <span className="text-red-600 font-semibold">Unqualified</span>.
                  </p>
                </div>
                <span className="text-xs font-bold text-purple-700 px-2.5 py-0.5 bg-purple-100 rounded-md border border-purple-200">
                  {threshold}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min="0"
                  max="100"
                  step="5"
                  value={threshold}
                  onChange={(e) => setConfig({ ...config, threshold: parseInt(e.target.value, 10) || 60 })}
                  className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-purple-600"
                />
              </div>

              {/* Quick Select Buttons */}
              <div className="flex items-center gap-1.5 pt-1">
                <span className="text-[11px] text-slate-400 font-medium mr-1">Quick Presets:</span>
                {[25, 50, 60, 75, 80].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setConfig({ ...config, threshold: val })}
                    className={`px-2 py-0.5 rounded-md text-xs font-semibold transition-all cursor-pointer ${threshold === val
                      ? "bg-purple-600 text-white shadow-sm"
                      : "bg-white border border-slate-200 text-slate-600 hover:border-purple-300 hover:text-purple-700"
                      }`}
                  >
                    {val}
                  </button>
                ))}
              </div>
            </div>

            {/* 1-Click Industry Templates */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                  1-Click Industry Templates
                </label>
                <span className="text-[11px] text-slate-400">Click to fill prompt</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {industryTemplates.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setConfig({ ...config, prompt: t.prompt })}
                    className="px-2.5 py-1 bg-white hover:bg-purple-50 border border-slate-200 hover:border-purple-300 rounded-lg text-xs font-medium text-slate-700 hover:text-purple-700 transition-all cursor-pointer shadow-xs"
                  >
                    ✨ {t.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Scoring Prompt */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-800">
                  Custom Qualification Prompt
                </label>
                <span className="text-[11px] text-slate-400">
                  {(config.prompt || "").length} characters
                </span>
              </div>
              <textarea
                value={config.prompt || ""}
                onChange={(e) => setConfig({ ...config, prompt: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600 leading-relaxed"
                rows={5}
                placeholder="e.g. Evaluate whether this lead is qualified based on our conversation. Look for interest in our services, budget readiness, and business relevance."
              />
              <p className="text-[11px] text-slate-400 mt-1">
                The AI evaluates the prospect's replies against this prompt and calculates their 0-100 match score.
              </p>
            </div>

            {/* Profile Context Toggle */}
            <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-slate-800">Include Profile Context</span>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Provides Instagram bio, follower count, and account type to the AI.
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={!!config.includeProfileContext}
                    onChange={(e) => setConfig({ ...config, includeProfileContext: e.target.checked })}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-stone-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-200 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
                </label>
              </div>
            </div>

            {/* CRM Tags Section */}
            <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-slate-800">Auto-Assign CRM Tags</span>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Automatically tags leads based on the conversation context.
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={!!config.enableTags}
                    onChange={(e) => setConfig({ ...config, enableTags: e.target.checked })}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-stone-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-200 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
                </label>
              </div>

              {config.enableTags && (
                <div className="pt-2 border-t border-slate-200/80 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-600 font-medium">Auto-Tag Mode:</span>
                    <button
                      type="button"
                      onClick={() => setConfig({ ...config, autoTagMode: config.autoTagMode === false ? true : false })}
                      className="text-purple-600 hover:text-purple-800 font-semibold cursor-pointer"
                    >
                      {config.autoTagMode === false ? "Manual Select" : "All Company Tags (Auto)"}
                    </button>
                  </div>

                  {config.autoTagMode === false ? (
                    <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                      {availableCompanyTags.length > 0 ? (
                        availableCompanyTags.map((tag) => {
                          const isChecked = selectedTags.includes(tag);
                          return (
                            <label
                              key={tag}
                              className="flex items-center gap-2 p-1.5 bg-white border border-slate-200 rounded-lg text-xs cursor-pointer hover:bg-purple-50/50"
                            >
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={(e) => {
                                  const updated = e.target.checked
                                    ? [...selectedTags, tag]
                                    : selectedTags.filter((t) => t !== tag);
                                  setConfig({ ...config, selectedTags: updated });
                                }}
                                className="rounded text-purple-600 focus:ring-purple-500"
                              />
                              <span className="text-slate-700 font-medium">{tag}</span>
                            </label>
                          );
                        })
                      ) : (
                        <p className="text-[11px] text-slate-400 italic">
                          No tags found. Add tags in Settings &rarr; Pipeline Settings.
                        </p>
                      )}
                    </div>
                  ) : (
                    <p className="text-[11px] text-slate-500 bg-white p-2 rounded-lg border border-slate-200/80">
                      AI will evaluate the conversation and pick the most fitting tag from all {availableCompanyTags.length} tags configured in your company settings.
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Pipeline Stage Movement */}
            <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-slate-800">Auto-Update Pipeline Stage</span>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Moves lead into the appropriate CRM stage based on intent.
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={!!config.enablePipeline}
                    onChange={(e) => setConfig({ ...config, enablePipeline: e.target.checked })}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-stone-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-200 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
                </label>
              </div>

              {config.enablePipeline && (
                <div className="pt-2 border-t border-slate-200/80 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-600 font-medium">Stage Selection:</span>
                    <button
                      type="button"
                      onClick={() => setConfig({ ...config, autoPipelineMode: config.autoPipelineMode === false ? true : false })}
                      className="text-purple-600 hover:text-purple-800 font-semibold cursor-pointer"
                    >
                      {config.autoPipelineMode === false ? "Manual Select" : "All Pipeline Stages (Auto)"}
                    </button>
                  </div>

                  {config.autoPipelineMode === false ? (
                    <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                      {availableCompanyStatuses.length > 0 ? (
                        availableCompanyStatuses.map((st) => {
                          const isChecked = selectedStages.includes(st);
                          return (
                            <label
                              key={st}
                              className="flex items-center gap-2 p-1.5 bg-white border border-slate-200 rounded-lg text-xs cursor-pointer hover:bg-purple-50/50"
                            >
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={(e) => {
                                  const updated = e.target.checked
                                    ? [...selectedStages, st]
                                    : selectedStages.filter((s) => s !== st);
                                  setConfig({ ...config, selectedStages: updated });
                                }}
                                className="rounded text-purple-600 focus:ring-purple-500"
                              />
                              <span className="text-slate-700 font-medium">{st}</span>
                            </label>
                          );
                        })
                      ) : (
                        <p className="text-[11px] text-slate-400 italic">
                          No pipeline stages found. Configure custom statuses in Settings &rarr; Pipeline Settings.
                        </p>
                      )}
                    </div>
                  ) : (
                    <p className="text-[11px] text-slate-500 bg-white p-2 rounded-lg border border-slate-200/80">
                      AI will analyze the conversation context and assign the best stage from your pipeline statuses.
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Instant Deal-Breakers */}
            <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-slate-800">Instant Deal-Breakers</span>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Automatically fails leads with negative keywords or toxic speech.
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={!!config.enableDealBreakers}
                    onChange={(e) => setConfig({ ...config, enableDealBreakers: e.target.checked })}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-stone-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-200 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
                </label>
              </div>

              {config.enableDealBreakers && (
                <div className="pt-2 border-t border-slate-200/80 space-y-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Disqualifier Keywords (comma-separated)
                    </label>
                    <input
                      type="text"
                      value={config.disqualifierKeywords || ""}
                      onChange={(e) => setConfig({ ...config, disqualifierKeywords: e.target.value })}
                      className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-purple-500"
                      placeholder="e.g. seeking job, free advice, student, no money"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Profanity & Toxicity Guard
                    </label>
                    <select
                      value={config.toxicityGuard || "off"}
                      onChange={(e) => setConfig({ ...config, toxicityGuard: e.target.value })}
                      className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-purple-500 bg-white"
                    >
                      <option value="off">Off (Standard evaluation)</option>
                      <option value="basic">Basic (Allow casual friendly slang, flag abusive harassment)</option>
                      <option value="strict">Strict (Disqualify any offensive or vulgar language)</option>
                    </select>
                  </div>
                </div>
              )}
            </div>

            {/* Lead Fit Radar / Multi-Factors */}
            <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-slate-800">Lead Fit Radar Breakdown</span>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Factors rated (Low / Med / High) and saved to CRM lead drawer:
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const allKeys = ["budget", "urgency", "authority", "businessFit", "timeline"];
                    const next = currentFactors.length === allKeys.length ? [] : allKeys;
                    setConfig({ ...config, selectedFactors: next });
                  }}
                  className="text-[11px] text-purple-600 hover:text-purple-800 font-semibold cursor-pointer"
                >
                  {currentFactors.length === 5 ? "Clear" : "Select All"}
                </button>
              </div>

              <div className="grid grid-cols-1 gap-1.5 pt-1">
                {[
                  { key: "budget", label: "Budget & Financial Readiness" },
                  { key: "urgency", label: "Need & Problem Urgency" },
                  { key: "authority", label: "Decision-Making Authority" },
                  { key: "businessFit", label: "Business & Niche Fit" },
                  { key: "timeline", label: "Timeline & Ready to Start" },
                ].map((f) => {
                  const isChecked = currentFactors.includes(f.key);
                  return (
                    <label
                      key={f.key}
                      className="flex items-center gap-2 p-1.5 bg-white border border-slate-200 rounded-lg text-xs cursor-pointer hover:bg-purple-50/50"
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={(e) => {
                          const updated = e.target.checked
                            ? [...currentFactors, f.key]
                            : currentFactors.filter((k) => k !== f.key);
                          setConfig({ ...config, selectedFactors: updated });
                        }}
                        className="rounded text-purple-600 focus:ring-purple-500"
                      />
                      <span className="text-slate-700 font-medium">{f.label}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* AI Model Routing Override for Profile Scoring */}
            <AiModelOverrideSelector
              overrideEnabled={!!config.overrideAiRouting}
              providerKey={config.overrideProviderKey || "groq"}
              modelId={config.overrideModelId || ""}
              fallbackProviderKey={config.fallbackProviderKey || ""}
              fallbackModelId={config.fallbackModelId || ""}
              title="Qualification AI Model Routing"
              description="Override the provider/model used to evaluate and score leads for this node."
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
        );
}
