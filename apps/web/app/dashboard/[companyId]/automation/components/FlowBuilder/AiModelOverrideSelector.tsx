"use client";

import { useState } from "react";
import { Cpu, ChevronDown, Sparkles, Shield, AlertCircle } from "lucide-react";
import { PROVIDER_CATALOGS } from "@instance/ai-connectors";
import { AiProviderKey } from "@instance/types";

interface AiModelOverrideSelectorProps {
  overrideEnabled?: boolean;
  providerKey?: string;
  modelId?: string;
  fallbackProviderKey?: string;
  fallbackModelId?: string;
  onChange: (updates: {
    overrideAiRouting: boolean;
    overrideProviderKey?: string;
    overrideModelId?: string;
    fallbackProviderKey?: string;
    fallbackModelId?: string;
  }) => void;
  title?: string;
  description?: string;
  compact?: boolean;
}

export function AiModelOverrideSelector({
  overrideEnabled = false,
  providerKey = "groq",
  modelId = "",
  fallbackProviderKey = "",
  fallbackModelId = "",
  onChange,
  title = "AI Model Routing & Fallback",
  description = "Override the default company-wide AI provider and model specifically for this node.",
  compact = false,
}: AiModelOverrideSelectorProps) {
  const [isCustomModel, setIsCustomModel] = useState<boolean>(() => {
    if (!modelId) return false;
    const cat = PROVIDER_CATALOGS[providerKey as AiProviderKey];
    if (!cat) return true;
    return !cat.models.some((m) => m.id === modelId);
  });

  const [isCustomFallbackModel, setIsCustomFallbackModel] = useState<boolean>(() => {
    if (!fallbackModelId) return false;
    const cat = PROVIDER_CATALOGS[fallbackProviderKey as AiProviderKey];
    if (!cat) return true;
    return !cat.models.some((m) => m.id === fallbackModelId);
  });

  const currentProviderCatalog = PROVIDER_CATALOGS[providerKey as AiProviderKey] || PROVIDER_CATALOGS.groq;
  const currentFallbackCatalog = fallbackProviderKey
    ? PROVIDER_CATALOGS[fallbackProviderKey as AiProviderKey]
    : null;

  const handleToggle = (checked: boolean) => {
    if (checked) {
      const defaultProvider = "groq";
      const defaultModel = PROVIDER_CATALOGS.groq.defaultModel;
      onChange({
        overrideAiRouting: true,
        overrideProviderKey: providerKey || defaultProvider,
        overrideModelId: modelId || defaultModel,
        fallbackProviderKey: fallbackProviderKey || undefined,
        fallbackModelId: fallbackModelId || undefined,
      });
    } else {
      onChange({
        overrideAiRouting: false,
        overrideProviderKey: undefined,
        overrideModelId: undefined,
        fallbackProviderKey: undefined,
        fallbackModelId: undefined,
      });
    }
  };

  const handleProviderChange = (newProvider: AiProviderKey) => {
    const catalog = PROVIDER_CATALOGS[newProvider];
    const defaultM = catalog?.defaultModel || "";
    setIsCustomModel(false);
    onChange({
      overrideAiRouting: true,
      overrideProviderKey: newProvider,
      overrideModelId: defaultM,
      fallbackProviderKey: fallbackProviderKey || undefined,
      fallbackModelId: fallbackModelId || undefined,
    });
  };

  const handleModelChange = (newModel: string) => {
    if (newModel === "__custom__") {
      setIsCustomModel(true);
      return;
    }
    setIsCustomModel(false);
    onChange({
      overrideAiRouting: true,
      overrideProviderKey: providerKey,
      overrideModelId: newModel,
      fallbackProviderKey: fallbackProviderKey || undefined,
      fallbackModelId: fallbackModelId || undefined,
    });
  };

  const handleFallbackProviderChange = (fbProv: string) => {
    if (!fbProv) {
      onChange({
        overrideAiRouting: true,
        overrideProviderKey: providerKey,
        overrideModelId: modelId,
        fallbackProviderKey: undefined,
        fallbackModelId: undefined,
      });
      return;
    }
    const cat = PROVIDER_CATALOGS[fbProv as AiProviderKey];
    const defaultM = cat?.defaultModel || "";
    setIsCustomFallbackModel(false);
    onChange({
      overrideAiRouting: true,
      overrideProviderKey: providerKey,
      overrideModelId: modelId,
      fallbackProviderKey: fbProv,
      fallbackModelId: defaultM,
    });
  };

  return (
    <div className={`border rounded-2xl transition-all ${overrideEnabled ? "bg-violet-50/40 border-violet-200" : "bg-slate-50 border-slate-200"} ${compact ? "p-3 space-y-2.5" : "p-4 space-y-3.5"}`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className={`p-1.5 rounded-lg ${overrideEnabled ? "bg-violet-100 text-violet-700" : "bg-slate-200 text-slate-600"}`}>
            <Cpu className="w-4 h-4" />
          </div>
          <div>
            <span className="text-xs font-bold text-slate-800">{title}</span>
            {!compact && (
              <p className="text-[11px] text-slate-500 mt-0.5">{description}</p>
            )}
          </div>
        </div>

        <label className="relative inline-flex items-center cursor-pointer">
          <input
            type="checkbox"
            checked={overrideEnabled}
            onChange={(e) => handleToggle(e.target.checked)}
            className="sr-only peer"
          />
          <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-violet-600"></div>
        </label>
      </div>

      {!overrideEnabled ? (
        <div className="p-2.5 bg-white border border-slate-200 rounded-xl flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 text-slate-600">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            <span className="font-medium">Inherited from Company Settings</span>
          </div>
          <span className="text-[11px] text-slate-400 font-mono">Dynamic Fallback Active</span>
        </div>
      ) : (
        <div className="space-y-3 pt-1">
          {/* Primary Model Selection */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Primary Provider
              </label>
              <select
                value={providerKey}
                onChange={(e) => handleProviderChange(e.target.value as AiProviderKey)}
                className="w-full text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 bg-white text-slate-800 font-medium focus:outline-none focus:ring-1 focus:ring-violet-500"
              >
                {Object.values(PROVIDER_CATALOGS).map((cat) => (
                  <option key={cat.key} value={cat.key}>
                    {cat.name} ({cat.defaultModel.split("-").slice(0, 2).join(" ")})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-[11px] font-semibold text-slate-700">
                  Target Model ID
                </label>
                <button
                  type="button"
                  onClick={() => setIsCustomModel(!isCustomModel)}
                  className="text-[10px] text-violet-600 hover:text-violet-800 font-medium underline"
                >
                  {isCustomModel ? "Select Preset" : "Enter Custom ID"}
                </button>
              </div>

              {isCustomModel ? (
                <input
                  type="text"
                  value={modelId}
                  onChange={(e) =>
                    onChange({
                      overrideAiRouting: true,
                      overrideProviderKey: providerKey,
                      overrideModelId: e.target.value,
                      fallbackProviderKey: fallbackProviderKey || undefined,
                      fallbackModelId: fallbackModelId || undefined,
                    })
                  }
                  placeholder="e.g. claude-3-7-sonnet-20250219"
                  className="w-full text-xs font-mono border border-slate-200 rounded-lg px-2.5 py-1.5 bg-white text-slate-800 focus:outline-none focus:ring-1 focus:ring-violet-500"
                />
              ) : (
                <select
                  value={modelId || currentProviderCatalog.defaultModel}
                  onChange={(e) => handleModelChange(e.target.value)}
                  className="w-full text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 bg-white text-slate-800 font-medium focus:outline-none focus:ring-1 focus:ring-violet-500"
                >
                  {currentProviderCatalog.models.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} ({m.id})
                    </option>
                  ))}
                  <option value="__custom__">+ Custom Model ID...</option>
                </select>
              )}
            </div>
          </div>

          {/* Fallback Failover Route */}
          <div className="pt-2 border-t border-violet-100 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
              <Shield className="w-3.5 h-3.5 text-violet-600" />
              <span>Dedicated Failover Fallback (Optional)</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <select
                  value={fallbackProviderKey}
                  onChange={(e) => handleFallbackProviderChange(e.target.value)}
                  className="w-full text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 bg-white text-slate-800 focus:outline-none focus:ring-1 focus:ring-violet-500"
                >
                  <option value="">Default Company Fallback</option>
                  {Object.values(PROVIDER_CATALOGS)
                    .filter((c) => c.key !== providerKey)
                    .map((cat) => (
                      <option key={cat.key} value={cat.key}>
                        {cat.name}
                      </option>
                    ))}
                </select>
              </div>

              {fallbackProviderKey && currentFallbackCatalog && (
                <div>
                  {isCustomFallbackModel ? (
                    <input
                      type="text"
                      value={fallbackModelId}
                      onChange={(e) =>
                        onChange({
                          overrideAiRouting: true,
                          overrideProviderKey: providerKey,
                          overrideModelId: modelId,
                          fallbackProviderKey,
                          fallbackModelId: e.target.value,
                        })
                      }
                      placeholder="e.g. gpt-4o-mini"
                      className="w-full text-xs font-mono border border-slate-200 rounded-lg px-2.5 py-1.5 bg-white text-slate-800 focus:outline-none focus:ring-1 focus:ring-violet-500"
                    />
                  ) : (
                    <select
                      value={fallbackModelId || currentFallbackCatalog.defaultModel}
                      onChange={(e) => {
                        if (e.target.value === "__custom__") {
                          setIsCustomFallbackModel(true);
                          return;
                        }
                        onChange({
                          overrideAiRouting: true,
                          overrideProviderKey: providerKey,
                          overrideModelId: modelId,
                          fallbackProviderKey,
                          fallbackModelId: e.target.value,
                        });
                      }}
                      className="w-full text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 bg-white text-slate-800 focus:outline-none focus:ring-1 focus:ring-violet-500"
                    >
                      {currentFallbackCatalog.models.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name}
                        </option>
                      ))}
                      <option value="__custom__">+ Custom Model ID...</option>
                    </select>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
