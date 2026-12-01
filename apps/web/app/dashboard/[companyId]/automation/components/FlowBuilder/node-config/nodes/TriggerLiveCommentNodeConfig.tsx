"use client";

import React from "react";
import { Radio } from "lucide-react";
import {
  FuzzyMatchSettings,
  AutoLikeCommentToggle,
  NegativeSentimentShield,
  AudienceFilterSelector,
} from "../index";

interface TriggerLiveCommentNodeConfigProps {
  config: Record<string, any>;
  setConfig: (config: any) => void;
  keywordsInput: string;
  setKeywordsInput: (val: string) => void;
}

export function TriggerLiveCommentNodeConfig({
  config,
  setConfig,
  keywordsInput,
  setKeywordsInput,
}: TriggerLiveCommentNodeConfigProps) {
  return (
    <div className="space-y-4">
      {/* Live Stream Explainer Banner */}
      <div className="flex items-start gap-3 p-3.5 bg-rose-50/80 rounded-xl border border-rose-200">
        <div className="w-8 h-8 rounded-lg bg-rose-600 text-white flex items-center justify-center shrink-0">
          <Radio className="w-4 h-4 animate-pulse" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-bold text-rose-950">
            Instagram Live Mode Active
          </p>
          <p className="text-[11px] text-rose-700 mt-0.5 leading-relaxed">
            This trigger automatically listens whenever your Instagram account goes Live. No post selection is needed.
          </p>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">
          Keywords (optional - separate multiple with commas)
        </label>
        <textarea
          value={keywordsInput}
          onChange={(e) => {
            setKeywordsInput(e.target.value);
          }}
          onBlur={(e) => {
            const keywords = e.target.value.split(",").map((k: string) => k.trim()).filter(Boolean);
            setConfig({
              ...config,
              keywords,
              matchType: config.fuzzyMatch ? "FUZZY" : "CONTAINS",
            });
          }}
          className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm cursor-pointer"
          rows={3}
          placeholder="deal, offer, link, buy, price, info"
        />
        <p className="text-xs text-slate-500 mt-1">
          {config.keywords && config.keywords.length > 0
            ? `Enter keywords separated by commas. Triggers if the live comment contains any of these ${config.keywords.length} keywords.`
            : "Leave empty to trigger on any comment during your Live stream. Or enter keywords to trigger only when comments contain them."}
        </p>
        {config.keywords && config.keywords.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1">
            {config.keywords.map((keyword: string, index: number) => (
              <span
                key={index}
                className="px-2 py-1 bg-rose-100 text-rose-700 text-xs rounded font-medium"
              >
                {keyword}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Universal Fuzzy Keyword Matching */}
      <FuzzyMatchSettings
        config={config}
        setConfig={setConfig}
        keywords={config.keywords || []}
      />

      {/* Auto-Like Live Comment */}
      <AutoLikeCommentToggle config={config} setConfig={setConfig} />

      {/* Negative Sentiment & Spam Shield */}
      <NegativeSentimentShield config={config} setConfig={setConfig} />

      {/* Audience Filter */}
      <AudienceFilterSelector config={config} setConfig={setConfig} />
    </div>
  );
}
