"use client";

import React, { useState, useEffect } from "react";
import {
  ShieldCheck,
  UserCheck,
  Clock,
  Loader2,
} from "lucide-react";
import { AiConnectorDto } from "@instance/types";
import { PROVIDER_CATALOGS } from "@instance/ai-connectors";
import { toast } from "@/lib/toast";

interface FallbackStrategyTabProps {
  connectors: AiConnectorDto[];
}

export default function FallbackStrategyTab({ connectors }: FallbackStrategyTabProps) {
  const [bridgeMessage, setBridgeMessage] = useState(
    "Thanks for your patience! One of our senior specialists is reviewing your message right now and will jump in shortly."
  );
  const [timeoutSeconds, setTimeoutSeconds] = useState(8);
  const [targetStage, setTargetStage] = useState<string>("");
  const [targetTag, setTargetTag] = useState<string>("");
  const [availableStages, setAvailableStages] = useState<string[]>([]);
  const [availableTags, setAvailableTags] = useState<string[]>([]);
  const [isSaved, setIsSaved] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      setIsLoading(true);
      try {
        const [stratRes, crmRes] = await Promise.all([
          fetch("/api/ai-connectors/fallback-strategy"),
          fetch("/api/crm/pipeline-config"),
        ]);

        if (crmRes.ok) {
          const crmData = await crmRes.json();
          const statuses = crmData.customStatuses || crmData.config?.customStatuses || [];
          const tags = crmData.customTags || crmData.config?.customTags || [];
          setAvailableStages(statuses);
          setAvailableTags(tags);
        }

        if (stratRes.ok) {
          const strat = await stratRes.json();
          if (typeof strat.circuitBreakerTimeout === "number") {
            setTimeoutSeconds(strat.circuitBreakerTimeout);
          }
          if (strat.bridgeMessage) {
            setBridgeMessage(strat.bridgeMessage);
          }
          if (strat.targetStage) setTargetStage(strat.targetStage);
          if (strat.targetTag) setTargetTag(strat.targetTag);
        }
      } catch (err) {
        console.error("Failed to load fallback strategy or pipeline config:", err);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, []);

  const activeConnectors = connectors
    .filter((c) => c.isActive)
    .sort((a, b) => (a.fallbackTier || 1) - (b.fallbackTier || 1));

  const handleSavePolicy = async () => {
    setIsSaving(true);
    try {
      const res = await fetch("/api/ai-connectors/fallback-strategy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          circuitBreakerTimeout: timeoutSeconds,
          bridgeMessage,
          targetStage: targetStage || undefined,
          targetTag: targetTag || undefined,
        }),
      });

      if (!res.ok) {
        throw new Error("Failed to save fallback strategy");
      }

      setIsSaved(true);
      toast.success("Handoff Strategy Saved", "Failover circuit breaker and emergency policies have been updated.");
      setTimeout(() => setIsSaved(false), 2500);
    } catch (err: any) {
      toast.error("Save Failed", err.message || "Could not save handoff strategy.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Intro Header */}
      <div>
        <h3 className="text-base font-bold text-slate-900">
          Autonomous Cascading Failover & Emergency Human Handoff
        </h3>
        <p className="text-xs text-slate-500">
          When an AI provider times out or hits API rate limits, traffic silently cascades down your verified tiers so customer Instagram DMs are never dropped.
        </p>
      </div>

      {/* Ordered Fallback Chain Cards */}
      <div className="space-y-3">
        <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          Active Failover Sequence
        </h4>

        {activeConnectors.length === 0 ? (
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs">
            No custom AI providers are currently connected. The system will fall back to platform-managed Groq inference.
          </div>
        ) : (
          <div className="space-y-2">
            {activeConnectors.map((c, index) => {
              const meta = PROVIDER_CATALOGS[c.providerKey];
              const isPrimary = index === 0;

              return (
                <div
                  key={c.id}
                  className={`p-4 rounded-2xl border flex items-center justify-between ${isPrimary
                    ? "bg-violet-50/40 border-violet-200"
                    : "bg-white border-slate-200"
                    }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-7 h-7 rounded-xl flex items-center justify-center text-xs font-bold ${isPrimary
                        ? "bg-violet-600 text-white"
                        : "bg-slate-200 text-slate-700"
                        }`}
                    >
                      {index + 1}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-900">
                          {meta?.name || c.providerKey}
                        </span>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                          {c.modelId}
                        </span>
                      </div>
                      <span className="text-[11px] text-slate-500">
                        {isPrimary
                          ? "Primary Route - Ultra-low latency inference"
                          : `Tier ${c.fallbackTier} Backup - Dispatches if Tier ${index} fails`}
                      </span>
                    </div>
                  </div>

                  <span
                    className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${isPrimary
                      ? "bg-violet-100 text-violet-800 border-violet-300"
                      : "bg-blue-50 text-blue-700 border-blue-200"
                      }`}
                  >
                    {isPrimary ? "Tier 1: Primary" : `Tier ${c.fallbackTier}: Backup`}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Timeout setting */}
      <div className="p-5 bg-white border border-slate-200 rounded-2xl space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-slate-500" />
            Circuit Breaker Timeout Threshold
          </label>
          <span className="text-xs font-mono font-bold text-slate-900">
            {timeoutSeconds} seconds
          </span>
        </div>
        <input
          type="range"
          min="4"
          max="15"
          step="1"
          value={timeoutSeconds}
          onChange={(e) => setTimeoutSeconds(parseInt(e.target.value))}
          className="w-full accent-blue-600 h-1.5 bg-slate-100 rounded cursor-pointer"
        />
        <p className="text-[11px] text-slate-500">
          If an active provider does not respond within this window, the request instantly cascades to the next eligible tier.
        </p>
      </div>

      {/* Emergency Human Handoff Policy */}
      <div className="p-5 rounded-2xl space-y-4 shadow-sm border border-slate-400/30 bg-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-rose-800/20 text-rose-800 flex items-center justify-center">
              <UserCheck className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                Emergency Human Handoff Policy
              </h4>
              <p className="text-[11px] text-slate-500">
                Triggered automatically if every connected AI provider encounters an outage or timeout.
              </p>
            </div>
          </div>
          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-rose-700/20 text-rose-800 border border-rose-700/30">
            Active Guardrail
          </span>
        </div>

        {/* Form fields */}
        <div className="space-y-3 pt-1">
          <div>
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">
              Customer Bridge Message
            </label>
            <textarea
              rows={2}
              value={bridgeMessage}
              onChange={(e) => setBridgeMessage(e.target.value)}
              className="w-full p-2.5 text-xs rounded-xl border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <span className="text-[10px] text-slate-500 mt-0.5 block">
              Sent once to the lead on Instagram to keep them engaged while a human takes over.
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-xl border border-slate-200 space-y-1">
              <span className="text-[10px] text-slate-700 block font-semibold">CRM Stage Assigned</span>
              <select
                value={targetStage}
                onChange={(e) => setTargetStage(e.target.value)}
                className="w-full text-xs font-semibold text-amber-700 border border-slate-200 rounded-lg p-2 bg-slate-50 focus:bg-white"
              >
                <option value="">(None / Keep Current)</option>
                {availableStages.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div className="p-3 rounded-xl border border-slate-200 space-y-1">
              <span className="text-[10px] text-slate-700 block font-semibold">CRM Tag Applied</span>
              <select
                value={targetTag}
                onChange={(e) => setTargetTag(e.target.value)}
                className="w-full text-xs font-semibold text-violet-700 border border-slate-200 rounded-lg p-2 bg-slate-50 focus:bg-white"
              >
                <option value="">(None / No Tag)</option>
                {availableTags.map((tg) => (
                  <option key={tg} value={tg}>
                    {tg}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="button"
            onClick={handleSavePolicy}
            disabled={isSaving}
            className="px-4 py-1.5 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white transition-colors cursor-pointer flex items-center gap-1.5"
          >
            {isSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            <span>{isSaved ? "Policy Saved!" : "Save Handoff Strategy"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
