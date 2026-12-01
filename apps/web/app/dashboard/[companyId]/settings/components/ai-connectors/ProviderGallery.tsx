"use client";

import React from "react";
import {
  Cpu,
  Bot,
  Sparkles,
  Layers,
  Globe,
  Server,
  Zap,
  Settings,
  Plus,
  Sliders,
  ExternalLink,
} from "lucide-react";
import { AiConnectorDto, AiProviderKey } from "@instance/types";
import { PROVIDER_CATALOGS } from "@instance/ai-connectors";

interface ProviderGalleryProps {
  connectors: AiConnectorDto[];
  onOpenDrawer: (providerKey: AiProviderKey, connector?: AiConnectorDto) => void;
}

const PROVIDER_ICONS: Record<string, React.ElementType> = {
  groq: Zap,
  openai: Sparkles,
  anthropic: Bot,
  xai: Cpu,
  deepseek: Layers,
  gemini: Globe,
  openrouter: Server,
  mistral: Bot,
  perplexity: Globe,
  custom: Sliders,
};

export default function ProviderGallery({ connectors, onOpenDrawer }: ProviderGalleryProps) {
  const standardKeys: AiProviderKey[] = [
    "groq",
    "openai",
    "anthropic",
    "xai",
    "deepseek",
    "gemini",
    "openrouter",
    "mistral",
    "perplexity",
  ];

  const getConnectorForProvider = (key: AiProviderKey) => {
    return connectors.find((c) => c.providerKey === key);
  };

  const customConnectors = connectors.filter(
    (c) => c.isCustom || Boolean(c.baseUrl) || c.providerKey.startsWith("custom")
  );

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-base font-bold text-slate-900">Supported AI Providers</h3>
        <p className="text-xs text-slate-500">
          Connect direct API credentials for large language models powering your sales chat, qualification scoring, and funnels.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Standard Providers */}
        {standardKeys.map((key) => {
          const meta = PROVIDER_CATALOGS[key];
          const connector = getConnectorForProvider(key);
          const isConnected = !!connector && connector.isActive;
          const Icon = PROVIDER_ICONS[key] || Bot;

          let badgeStyle = "bg-slate-50 text-slate-600 border-slate-200";
          let badgeLabel = "Not Connected";

          if (isConnected) {
            if (connector.fallbackTier === 1) {
              badgeStyle = "bg-violet-100 text-violet-800 border-violet-300";
              badgeLabel = "Tier 1: Primary";
            } else if (connector.fallbackTier === 2) {
              badgeStyle = "bg-blue-50 text-blue-700 border-blue-200";
              badgeLabel = "Tier 2: Secondary";
            } else {
              badgeStyle = "bg-blue-50 text-blue-700 border-blue-200";
              badgeLabel = `Tier ${connector.fallbackTier}: Fallback`;
            }
          }

          return (
            <div
              key={key}
              className={`p-5 rounded-2xl border transition-all flex flex-col justify-between ${isConnected
                ? "bg-white border-slate-200 shadow-sm ring-1 ring-slate-900/5 hover:border-slate-300"
                : "bg-slate-50/50 border-slate-200/80 hover:border-slate-300 hover:bg-white"
                }`}
            >
              <div>
                {/* Card Header */}
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center border transition-all ${isConnected
                        ? "bg-blue-50 text-blue-600 border-blue-200/80 shadow-xs"
                        : "bg-slate-100 text-slate-400 border-slate-200/60"
                        }`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">{meta?.name || key}</h4>
                      <span className="text-[10px] text-slate-500 block">Text LLM</span>
                    </div>
                  </div>

                  <span
                    className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full border ${badgeStyle}`}
                  >
                    {badgeLabel}
                  </span>
                </div>

                {/* Tagline */}
                <p className="text-xs text-slate-500 line-clamp-2 mb-4 leading-relaxed">
                  {meta?.tagline || "Standard provider"}
                </p>

                {/* Model badge if connected */}
                {isConnected && (
                  <div className="mb-4 p-2 bg-slate-50 rounded-xl border border-slate-200/70 text-xs flex items-center justify-between">
                    <span className="text-[11px] text-slate-500">Active Model:</span>
                    <span className="font-mono text-[11px] font-bold text-slate-800 truncate max-w-[170px]" title={connector.modelId}>
                      {connector.modelId}
                    </span>
                  </div>
                )}
              </div>

              {/* Action button */}
              <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[11px] text-slate-400 font-mono" />

                <button
                  type="button"
                  onClick={() => onOpenDrawer(key, connector)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${isConnected
                    ? "bg-slate-100 text-slate-800 hover:bg-slate-200 border border-slate-200"
                    : "bg-blue-600 text-white hover:bg-blue-700 shadow-sm"
                    }`}
                >
                  {isConnected ? (
                    <>
                      <Settings className="w-3.5 h-3.5" />
                      Configure
                    </>
                  ) : (
                    "Connect"
                  )}
                </button>
              </div>
            </div>
          );
        })}

        {/* Custom Connected Providers */}
        {customConnectors.map((connector) => {
          const isConnected = connector.isActive;
          let badgeStyle = "bg-violet-100 text-violet-800 border-violet-300";
          let badgeLabel = "Tier 1: Primary";

          if (connector.fallbackTier === 2) {
            badgeStyle = "bg-blue-50 text-blue-700 border-blue-200";
            badgeLabel = "Tier 2: Secondary";
          } else if (connector.fallbackTier > 2) {
            badgeStyle = "bg-blue-50 text-blue-700 border-blue-200";
            badgeLabel = `Tier ${connector.fallbackTier}: Fallback`;
          }

          return (
            <div
              key={connector.id}
              className="p-5 rounded-2xl border transition-all flex flex-col justify-between bg-white border-slate-200 shadow-sm ring-1 ring-slate-900/5 hover:border-slate-300"
            >
              <div>
                {/* Card Header */}
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-violet-50 text-violet-600 border border-violet-200/80 shadow-xs">
                      <Sliders className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-900 truncate max-w-[140px]" title={connector.name || "Custom AI"}>
                        {connector.name || "Custom AI"}
                      </h4>
                      <span className="text-[10px] text-violet-600 font-semibold block">Custom OpenAI API</span>
                    </div>
                  </div>

                  <span
                    className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full border ${badgeStyle}`}
                  >
                    {badgeLabel}
                  </span>
                </div>

                {/* Tagline / Base URL */}
                <p className="text-xs text-slate-500 font-mono truncate mb-4" title={connector.baseUrl || ""}>
                  {connector.baseUrl || "Custom Endpoint"}
                </p>

                {/* Model badge */}
                <div className="mb-4 p-2 bg-slate-50 rounded-xl border border-slate-200/70 text-xs flex items-center justify-between">
                  <span className="text-[11px] text-slate-500">Model:</span>
                  <span className="font-mono text-[11px] font-bold text-slate-800 truncate max-w-[170px]" title={connector.modelId}>
                    {connector.modelId}
                  </span>
                </div>
              </div>

              {/* Action button */}
              <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[10px] text-slate-400 font-medium">Custom</span>

                <button
                  type="button"
                  onClick={() => onOpenDrawer(connector.providerKey, connector)}
                  className="px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 bg-slate-100 text-slate-800 hover:bg-slate-200 border border-slate-200"
                >
                  <Settings className="w-3.5 h-3.5" />
                  Configure
                </button>
              </div>
            </div>
          );
        })}

        {/* Permanent Dotted Plus Card - Always visible to add 1, 2, 5, 10+ custom connectors */}
        <div
          role="button"
          tabIndex={0}
          onClick={() => onOpenDrawer("custom")}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              onOpenDrawer("custom");
            }
          }}
          className="p-5 rounded-2xl border-2 border-dashed border-slate-300 hover:border-blue-500 hover:bg-blue-50/20 transition-all flex flex-col justify-between items-center text-center cursor-pointer min-h-[220px] group"
        >
          <div className="my-auto flex flex-col items-center">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-600 group-hover:bg-blue-600 group-hover:text-white transition-all flex items-center justify-center mb-3 shadow-sm">
              <Plus className="w-6 h-6 transition-transform group-hover:scale-110" />
            </div>
            <h4 className="text-sm font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
              Add Custom Provider
            </h4>
            <p className="text-xs text-slate-500 mt-1 max-w-[220px] leading-relaxed">
              Connect any OpenAI-compatible API, private LLM (Qwen, Ollama, AI Fiesta), or custom gateway.
            </p>
          </div>

          <div className="pt-2 border-t border-dashed border-slate-200 w-full flex justify-center">
            <span className="text-xs font-bold text-blue-600 group-hover:text-blue-700 flex items-center gap-1">
              + Configure Custom AI
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
