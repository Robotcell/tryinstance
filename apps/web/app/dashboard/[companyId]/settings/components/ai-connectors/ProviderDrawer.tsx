"use client";

import React, { useState, useEffect } from "react";
import {
  X,
  Eye,
  EyeOff,
  Zap,
  CheckCircle2,
  AlertTriangle,
  Play,
  Lock,
  Trash2,
  RefreshCw,
  Loader2,
  Sliders,
  Sparkles,
} from "lucide-react";
import { toast } from "@/lib/toast";
import { AiConnectorDto, AiModelDescriptor, AiProviderKey } from "@instance/types";
import { PROVIDER_CATALOGS } from "@instance/ai-connectors";

interface ProviderDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  providerKey: AiProviderKey;
  existingConnector?: AiConnectorDto;
  onSaved: () => void;
  onDeleted?: () => void;
}

export default function ProviderDrawer({
  isOpen,
  onClose,
  providerKey,
  existingConnector,
  onSaved,
  onDeleted,
}: ProviderDrawerProps) {
  const isCustom =
    providerKey === "custom" ||
    Boolean(existingConnector?.isCustom || existingConnector?.baseUrl || providerKey?.startsWith("custom"));

  const meta = isCustom
    ? {
        name: existingConnector?.name || "Custom AI Provider",
        tagline: "Connect any OpenAI-compatible API, private server, or aggregator.",
        defaultModel: existingConnector?.modelId || "openai/gpt-oss-120b",
        models: [],
      }
    : PROVIDER_CATALOGS[providerKey] || {
        name: providerKey.toUpperCase(),
        tagline: "AI Large Language Model Provider",
        defaultModel: "default-model",
        models: [],
      };

  const [customName, setCustomName] = useState(existingConnector?.name || "");
  const [baseUrl, setBaseUrl] = useState(existingConnector?.baseUrl || "");
  const [apiKey, setApiKey] = useState("");
  const [showApiKey, setShowApiKey] = useState(false);
  const [organizationId, setOrganizationId] = useState(existingConnector?.organizationId || "");
  const [selectedModelId, setSelectedModelId] = useState(existingConnector?.modelId || meta.defaultModel);
  const [customModelId, setCustomModelId] = useState(isCustom ? existingConnector?.modelId || "" : "");
  const [fallbackTier, setFallbackTier] = useState<number>(existingConnector?.fallbackTier || 1);
  const [isSaving, setIsSaving] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Model catalog state
  const [availableModels, setAvailableModels] = useState<AiModelDescriptor[]>(meta.models);
  const [isFetchingModels, setIsFetchingModels] = useState(false);
  const [modelSource, setModelSource] = useState<"pre-cached" | "live">(isCustom ? "live" : "pre-cached");

  // Connection verifier state
  const [isVerifying, setIsVerifying] = useState(false);
  const [verifyResult, setVerifyResult] = useState<{ success: boolean; latencyMs?: number; error?: string } | null>(null);

  // Playground state
  const [isPlaygroundOpen, setIsPlaygroundOpen] = useState(false);
  const [playgroundPrompt, setPlaygroundPrompt] = useState("Hey! How much does your 1-on-1 coaching program cost?");
  const [temperature, setTemperature] = useState(0.7);
  const [maxTokens, setMaxTokens] = useState(150);
  const [isRunningPlayground, setIsRunningPlayground] = useState(false);
  const [playgroundOutput, setPlaygroundOutput] = useState<{ text: string; latencyMs: number; tokens: number } | null>(null);
  const [playgroundError, setPlaygroundError] = useState("");

  useEffect(() => {
    if (isOpen) {
      setApiKey("");
      setShowApiKey(false);
      setCustomName(existingConnector?.name || "");
      setBaseUrl(existingConnector?.baseUrl || "");
      setOrganizationId(existingConnector?.organizationId || "");
      setSelectedModelId(existingConnector?.modelId || meta.defaultModel);
      setCustomModelId(isCustom ? existingConnector?.modelId || "" : "");
      setFallbackTier(existingConnector?.fallbackTier || 1);
      setVerifyResult(null);
      setPlaygroundOutput(null);
      setPlaygroundError("");

      if (!isCustom) {
        loadModels();
      }
    }
  }, [isOpen, existingConnector, providerKey]);

  const loadModels = async () => {
    if (isCustom) return;
    setIsFetchingModels(true);
    try {
      const res = await fetch(`/api/ai-connectors/${providerKey}/models`);
      if (res.ok) {
        const data = await res.json();
        if (data.models && data.models.length > 0) {
          setAvailableModels(data.models);
          setModelSource(data.source || "live");
        }
      }
    } catch {
      // Keep pre-cached
    } finally {
      setIsFetchingModels(false);
    }
  };

  const getActiveModel = () => {
    if (isCustom) {
      return customModelId.trim() || selectedModelId.trim();
    }
    return customModelId.trim() || selectedModelId;
  };

  const handleTestConnection = async () => {
    const activeModel = getActiveModel();
    if (!activeModel) {
      toast.warning("Model ID required", "Please enter a Model ID to test.");
      return;
    }

    if (isCustom && !baseUrl.trim()) {
      toast.warning("Base URL required", "Please enter the provider Base URL to test.");
      return;
    }

    setIsVerifying(true);
    setVerifyResult(null);

    try {
      const res = await fetch("/api/ai-connectors/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          providerKey,
          baseUrl: isCustom ? baseUrl.trim() : undefined,
          apiKey: apiKey.trim() || undefined,
          modelId: activeModel,
          organizationId: organizationId.trim() || undefined,
        }),
      });

      const data = await res.json();
      setVerifyResult(data);
    } catch (err: any) {
      setVerifyResult({
        success: false,
        error: err.message || "Failed to dispatch verification request",
      });
    } finally {
      setIsVerifying(false);
    }
  };

  const handleRunPlayground = async (customPrompt?: string) => {
    const promptToSend = customPrompt || playgroundPrompt;
    if (!promptToSend.trim()) return;

    const activeModel = getActiveModel();
    if (!activeModel) {
      toast.warning("Model ID required", "Please specify a Model ID for the playground.");
      return;
    }

    setIsRunningPlayground(true);
    setPlaygroundError("");
    setPlaygroundOutput(null);

    try {
      const res = await fetch("/api/ai-connectors/playground", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          providerKey,
          baseUrl: isCustom ? baseUrl.trim() : undefined,
          apiKey: apiKey.trim() || undefined,
          modelId: activeModel,
          prompt: promptToSend,
          temperature,
          maxTokens,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setPlaygroundOutput({
          text: data.output,
          latencyMs: data.latencyMs,
          tokens: data.tokensUsed,
        });
      } else {
        setPlaygroundError(data.error || "Playground execution failed");
      }
    } catch (err: any) {
      setPlaygroundError(err.message || "Network error running playground");
    } finally {
      setIsRunningPlayground(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const activeModel = getActiveModel();

    if (isCustom) {
      if (!customName.trim()) {
        toast.warning("Name required", "Please provide a friendly name for this custom provider.");
        return;
      }
      if (!baseUrl.trim()) {
        toast.warning("Base URL required", "Please provide a Base URL (e.g. https://api.groq.com/openai/v1).");
        return;
      }
      if (!activeModel) {
        toast.warning("Model ID required", "Please enter the Model ID (e.g. qwen/qwen-2.5-72b-instruct).");
        return;
      }
    }

    if (!existingConnector && !apiKey.trim()) {
      toast.warning("API Key required", "Please provide a valid API key for this provider.");
      return;
    }

    setIsSaving(true);
    try {
      const res = await fetch("/api/ai-connectors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: existingConnector?.id,
          providerKey: isCustom ? (existingConnector?.providerKey || "custom") : providerKey,
          name: isCustom ? customName.trim() : undefined,
          baseUrl: isCustom ? baseUrl.trim() : undefined,
          apiKey: apiKey.trim() || undefined,
          organizationId: organizationId.trim() || undefined,
          modelId: activeModel,
          fallbackTier,
          isActive: true,
        }),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        toast.error("Failed to save connector", errorData.message || "Please check your configuration.");
        return;
      }

      toast.success(
        "Connector saved",
        `${isCustom ? customName || "Custom provider" : meta.name} settings saved successfully.`
      );
      onSaved();
      onClose();
    } catch (err: any) {
      toast.error("Failed to save connector", err?.message || "An unexpected error occurred.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = () => {
    if (!existingConnector?.id) return;
    setShowDeleteConfirm(true);
  };

  const handleConfirmDelete = async () => {
    if (!existingConnector?.id) return;
    setIsDeleting(true);

    try {
      const res = await fetch(`/api/ai-connectors/${existingConnector.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        toast.success(
          "Provider disconnected",
          `${isCustom ? customName || "Custom" : meta.name} connector was successfully disconnected.`
        );
        onDeleted?.();
        onClose();
      } else {
        const errData = await res.json().catch(() => ({}));
        toast.error("Failed to disconnect provider", errData.message || "Server returned an error.");
      }
    } catch (err: any) {
      toast.error("Failed to disconnect provider", err?.message || "Please try again.");
    } finally {
      setIsDeleting(false);
      setShowDeleteConfirm(false);
    }
  };

  if (!isOpen) return null;

  const activeModelDisplay = getActiveModel() || (isCustom ? "Not set" : meta.defaultModel);

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/20 backdrop-blur-xs transition-opacity">
      <div className="w-full max-w-xl h-full bg-white shadow-2xl flex flex-col justify-between overflow-y-auto border-l border-slate-200">
        {/* Header */}
        <div className="p-6 border-b border-slate-200/80 flex items-center justify-between sticky top-0 bg-white/95 backdrop-blur z-10">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold text-slate-900">
                {isCustom ? (customName || "Custom AI Provider") : meta.name}
              </h2>
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-violet-100 text-violet-700 border border-violet-200">
                {isCustom ? "Custom API" : "Text LLM"}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">{meta.tagline}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSave} className="p-6 space-y-6 flex-1">
          {/* Custom Provider Specific Fields */}
          {isCustom && (
            <>
              {/* Provider Friendly Name */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Provider Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. My Fast Groq, AI Fiesta, Qwen 2.5 Private"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  className="w-full px-3 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent font-medium text-slate-900"
                />
              </div>

              {/* Base URL */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Base URL (OpenAI-Compatible) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="url"
                  placeholder="https://api.groq.com/openai/v1 or https://api.together.xyz/v1"
                  value={baseUrl}
                  onChange={(e) => setBaseUrl(e.target.value)}
                  className="w-full px-3 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent font-mono text-slate-800"
                />
                <p className="text-[11px] text-slate-500">
                  Must expose standard OpenAI <code className="text-violet-600 font-mono">/chat/completions</code>.
                </p>
              </div>
            </>
          )}

          {/* API Key */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
              API Key {!existingConnector && <span className="text-rose-500">*</span>}
            </label>
            <div className="relative">
              <input
                type={showApiKey ? "text" : "password"}
                placeholder={existingConnector ? existingConnector.maskedApiKey : "sk-..."}
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                className="w-full pl-3 pr-10 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent font-mono"
              />
              <button
                type="button"
                onClick={() => setShowApiKey(!showApiKey)}
                className="absolute right-3 top-3 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                {showApiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <p className="text-[11px] text-slate-500 flex items-center gap-1">
              <Lock className="w-3 h-3 text-slate-400" />
              Encrypted at rest via AES-256-GCM. Never shown in plaintext.
            </p>
          </div>

          {/* Org ID */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
              Organization / Project ID (Optional)
            </label>
            <input
              type="text"
              placeholder="e.g. org-1234 or proj-abc"
              value={organizationId}
              onChange={(e) => setOrganizationId(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent font-mono"
            />
          </div>

          {/* Model Selection */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                {isCustom ? "Model ID" : "Select Model"} <span className="text-rose-500">*</span>
              </label>
              {!isCustom && (
                <button
                  type="button"
                  onClick={loadModels}
                  disabled={isFetchingModels}
                  className="text-[11px] text-blue-600 hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <RefreshCw className={`w-3 h-3 ${isFetchingModels ? "animate-spin" : ""}`} />
                  {modelSource === "live" ? "Refresh Live Models" : "Fetch Live Models"}
                </button>
              )}
            </div>

            {isCustom ? (
              <div>
                <input
                  type="text"
                  placeholder="e.g. openai/gpt-oss-120b, qwen/qwen-2.5-72b-instruct"
                  value={customModelId}
                  onChange={(e) => {
                    setCustomModelId(e.target.value);
                    setSelectedModelId(e.target.value);
                  }}
                  className="w-full px-3 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 font-mono text-slate-900"
                />
              </div>
            ) : (
              <>
                <select
                  value={selectedModelId}
                  onChange={(e) => {
                    setSelectedModelId(e.target.value);
                    setCustomModelId("");
                  }}
                  className="w-full px-3 py-2.5 text-sm rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent cursor-pointer font-medium text-slate-800"
                >
                  {availableModels.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name || m.id}
                    </option>
                  ))}
                </select>

                <div className="pt-1">
                  <span className="text-[11px] text-slate-500 block mb-1">
                    Or paste/type any custom model ID:
                  </span>
                  <input
                    type="text"
                    placeholder={`e.g. ${meta.defaultModel} or custom fine-tuned model`}
                    value={customModelId}
                    onChange={(e) => setCustomModelId(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 font-mono"
                  />
                </div>
              </>
            )}

            <p className="text-[11px] text-slate-500">
              Active model for this connector:{" "}
              <strong className="text-slate-800 font-mono">{activeModelDisplay}</strong>
            </p>
          </div>

          {/* Fallback Priority Tier */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
              Fallback Priority Tier
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { tier: 1, label: "Tier 1: Primary", sub: "Dispatched first" },
                { tier: 2, label: "Tier 2: Secondary", sub: "Auto-failover" },
                { tier: 3, label: "Tier 3: Emergency", sub: "Final safety net" },
              ].map((item) => (
                <button
                  key={item.tier}
                  type="button"
                  onClick={() => setFallbackTier(item.tier)}
                  className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                    fallbackTier === item.tier
                      ? "border-blue-600 bg-blue-50/60 ring-2 ring-blue-600/20"
                      : "border-slate-200 hover:border-slate-300 bg-white"
                  }`}
                >
                  <span className="block text-xs font-bold text-slate-900">{item.label}</span>
                  <span className="block text-[10px] text-slate-500 mt-0.5">{item.sub}</span>
                </button>
              ))}
            </div>
          </div>

          {/* 1-Click Connection Verifier */}
          <div className="pt-2 border-t border-slate-200/80 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Connection Verifier
                </h4>
                <p className="text-[11px] text-slate-500">
                  Dispatches a live handshake to verify credentials and latency.
                </p>
              </div>
              <button
                type="button"
                onClick={handleTestConnection}
                disabled={isVerifying || (!apiKey && !existingConnector) || (isCustom && !baseUrl)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-white text-slate-800 hover:bg-slate-50 border border-slate-300 shadow-xs hover:border-slate-400 disabled:opacity-50 transition-all cursor-pointer"
              >
                <Zap className={`w-3.5 h-3.5 ${isVerifying ? "animate-spin text-amber-500" : "text-amber-500"}`} />
                {isVerifying ? "Testing..." : "Test Connection"}
              </button>
            </div>

            {verifyResult && (
              <div
                className={`p-3 rounded-xl border text-xs flex items-start gap-2.5 ${
                  verifyResult.success
                    ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                    : "bg-rose-50 border-rose-200 text-rose-800"
                }`}
              >
                {verifyResult.success ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                )}
                <div>
                  <span className="font-bold block">
                    {verifyResult.success
                      ? `Verified Active (Latency: ${verifyResult.latencyMs}ms)`
                      : "Connection Failed"}
                  </span>
                  {!verifyResult.success && (
                    <span className="text-[11px] opacity-90 mt-0.5 block font-mono">
                      {verifyResult.error}
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Interactive Playground Section */}
          <div className="pt-2 border-t border-slate-200/80 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-violet-600" />
                  Interactive Playground
                </h4>
                <p className="text-[11px] text-slate-500">
                  Simulate lead conversations before taking this live.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsPlaygroundOpen(!isPlaygroundOpen)}
                className="text-xs font-semibold text-violet-600 hover:text-violet-700 cursor-pointer"
              >
                {isPlaygroundOpen ? "Hide Studio" : "Open Studio"}
              </button>
            </div>

            {isPlaygroundOpen && (
              <div className="bg-slate-50/80 border border-slate-200 rounded-2xl p-4 space-y-3">
                {/* Preset Persona Chips */}
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { label: "Casual DM Inquiry", prompt: "Hey! Do you have slots open for next week?" },
                    { label: "Price Objection", prompt: "That sounds awesome, but it is way out of my budget right now." },
                    { label: "Structured JSON", prompt: "Evaluate lead: Has 25k followers, niche fitness, budget $3k. Return JSON rubric." },
                  ].map((chip) => (
                    <button
                      key={chip.label}
                      type="button"
                      onClick={() => {
                        setPlaygroundPrompt(chip.prompt);
                        handleRunPlayground(chip.prompt);
                      }}
                      className="text-[10px] font-medium px-2.5 py-1 rounded-full bg-white border border-slate-200 text-slate-700 hover:border-violet-300 hover:text-violet-700 cursor-pointer transition-colors"
                    >
                      {chip.label}
                    </button>
                  ))}
                </div>

                {/* Input textarea */}
                <textarea
                  rows={2}
                  value={playgroundPrompt}
                  onChange={(e) => setPlaygroundPrompt(e.target.value)}
                  placeholder="Type a simulated message..."
                  className="w-full p-2.5 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-violet-600"
                />

                {/* Sliders */}
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <div className="flex justify-between text-[10px] font-bold text-slate-600">
                      <span>Temperature</span>
                      <span>{temperature}</span>
                    </div>
                    <input
                      type="range"
                      min="0.0"
                      max="1.0"
                      step="0.05"
                      value={temperature}
                      onChange={(e) => setTemperature(parseFloat(e.target.value))}
                      className="w-full accent-violet-600 h-1 bg-slate-200 rounded cursor-pointer mt-1"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between text-[10px] font-bold text-slate-600">
                      <span>Max Tokens</span>
                      <span>{maxTokens}</span>
                    </div>
                    <input
                      type="range"
                      min="50"
                      max="500"
                      step="25"
                      value={maxTokens}
                      onChange={(e) => setMaxTokens(parseInt(e.target.value))}
                      className="w-full accent-violet-600 h-1 bg-slate-200 rounded cursor-pointer mt-1"
                    />
                  </div>
                </div>

                {/* Run button */}
                <button
                  type="button"
                  onClick={() => handleRunPlayground()}
                  disabled={isRunningPlayground}
                  className="w-full py-2 rounded-xl text-xs font-bold bg-violet-600 hover:bg-violet-700 text-white flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Play className={`w-3.5 h-3.5 fill-current ${isRunningPlayground ? "animate-pulse" : ""}`} />
                  {isRunningPlayground ? "Generating Response..." : "Run Test Completion"}
                </button>

                {/* Response feed */}
                {playgroundOutput && (
                  <div className="p-3 bg-white rounded-xl border border-slate-200 space-y-1.5">
                    <div className="flex items-center justify-between text-[10px] text-slate-500 border-b border-slate-100 pb-1">
                      <span className="font-semibold text-emerald-700">Response Generated</span>
                      <div className="flex items-center gap-2">
                        <span>Latency: {playgroundOutput.latencyMs}ms</span>
                        <span>Tokens: ~{playgroundOutput.tokens}</span>
                      </div>
                    </div>
                    <p className="text-xs text-slate-800 whitespace-pre-wrap font-sans leading-relaxed">
                      {playgroundOutput.text}
                    </p>
                  </div>
                )}

                {playgroundError && (
                  <div className="p-2.5 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl font-mono">
                    {playgroundError}
                  </div>
                )}
              </div>
            )}
          </div>
        </form>

        {/* Footer */}
        <div className="p-6 border-t border-slate-200/80 bg-slate-50/70 flex items-center justify-between">
          <div>
            {existingConnector && (
              <button
                type="button"
                onClick={handleDelete}
                className="text-xs font-semibold text-rose-600 hover:text-rose-700 flex items-center gap-1 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Disconnect
              </button>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-200/60 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={isSaving}
              className="px-5 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-sm transition-colors cursor-pointer"
            >
              {isSaving ? "Saving..." : isCustom ? "Save Custom Provider" : "Save Provider"}
            </button>
          </div>
        </div>
      </div>

      {showDeleteConfirm && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/25 backdrop-blur-xs p-4 animate-in fade-in duration-200"
          onClick={() => {
            if (!isDeleting) setShowDeleteConfirm(false);
          }}
        >
          <div
            className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200 p-6 space-y-4 animate-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center text-red-600 shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-base font-bold text-slate-900">
                  Disconnect {isCustom ? customName || "Custom Provider" : meta.name}?
                </h3>
                <p className="text-sm text-slate-600 mt-1">
                  Are you sure you want to disconnect this AI provider? Automated messages and features relying on this connector will fail over to your configured backup providers.
                </p>
                <p className="text-xs text-slate-500 mt-2 font-medium">
                  This action cannot be undone.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setShowDeleteConfirm(false)}
                className="px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 rounded-xl transition-colors disabled:opacity-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={handleConfirmDelete}
                className="px-4 py-2 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 rounded-xl shadow-md shadow-red-200 transition-all flex items-center gap-2 disabled:opacity-50 cursor-pointer"
              >
                {isDeleting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Disconnecting...</span>
                  </>
                ) : (
                  <span>Disconnect Provider</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
