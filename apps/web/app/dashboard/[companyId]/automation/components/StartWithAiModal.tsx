"use client";

import { useState, useEffect } from "react";
import {
  X,
  Sparkles,
  Cpu,
  ArrowRight,
  Loader2,
  AlertCircle,
  HelpCircle,
  Wand2,
  Gift,
  Calendar,
  MessageSquare,
  Bot,
  Tag,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "@/lib/toast";
import { PROVIDER_CATALOGS } from "@instance/ai-connectors";
import { AiProviderKey, AiConnectorDto } from "@instance/types";

interface StartWithAiModalProps {
  isOpen: boolean;
  onClose: () => void;
  folderId: string;
  onSuccess: (automationId: string) => void;
  basePath: string;
}

const STARTER_PROMPTS = [
  {
    icon: Gift,
    label: "Lead Magnet Delivery",
    color: "text-amber-600 bg-amber-50 border-amber-200",
    text: "When someone comments 'BOOK' on my reel, reply to comment with a friendly message, wait 10 seconds, send a DM with the free PDF download link, and tag them as 'lead-magnet' in CRM.",
  },
  {
    icon: Calendar,
    label: "Webinar / Event RSVP",
    color: "text-blue-600 bg-blue-50 border-blue-200",
    text: "When someone DMs 'WEBINAR', ask for their best email address, wait for their reply, validate the email format, and send the private Zoom registration link.",
  },
  {
    icon: MessageSquare,
    label: "Comment to DM Funnel",
    color: "text-purple-600 bg-purple-50 border-purple-200",
    text: "When anyone comments 'PRICING' on my post, reply publicly saying 'Sent details to your DM!', wait 8 seconds, send private DM explaining the 3 pricing tiers, and ask which plan fits them.",
  },
  {
    icon: Bot,
    label: "AI Sales Rep Handoff",
    color: "text-emerald-600 bg-emerald-50 border-emerald-200",
    text: "When a follower DMs asking about our coaching program, reply with a warm welcome, then immediately hand off the conversation to an autonomous AI sales agent to qualify and book a discovery call.",
  },
  {
    icon: Tag,
    label: "Follower Gated VIP Code",
    color: "text-rose-600 bg-rose-50 border-rose-200",
    text: "When someone replies to my story, check if they follow me. If they follow me, send 20% off coupon code 'VIP20'. If not, send a message asking them to tap follow first to unlock the code.",
  },
  {
    icon: Sparkles,
    label: "Interactive 3-Button Menu",
    color: "text-indigo-600 bg-indigo-50 border-indigo-200",
    text: "When someone DMs 'START', wait 5 seconds and send a DM with 3 buttons: 'View Pricing' (link), 'Free Trial' (link), and 'Chat with Human' (reply button).",
  },
];

const GENERATION_STEPS = [
  "Analyzing funnel requirements...",
  "Selecting Instagram triggers & entry filters...",
  "Drafting conversion copy & human-like delays...",
  "Constructing node connections & conditions...",
  "Finalizing canvas layout...",
];

export default function StartWithAiModal({
  isOpen,
  onClose,
  folderId,
  onSuccess,
  basePath,
}: StartWithAiModalProps) {
  const [name, setName] = useState("");
  const [prompt, setPrompt] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [error, setError] = useState<string | null>(null);

  // Connectors state
  const [activeConnectors, setActiveConnectors] = useState<AiConnectorDto[]>([]);
  const [selectedProviderKey, setSelectedProviderKey] = useState<string>("");
  const [selectedModelId, setSelectedModelId] = useState<string>("");
  const [loadingConnectors, setLoadingConnectors] = useState(false);

  // Cycle generation steps while waiting
  useEffect(() => {
    if (!isGenerating) return;
    const interval = setInterval(() => {
      setStepIndex((prev) => (prev + 1) % GENERATION_STEPS.length);
    }, 2400);
    return () => clearInterval(interval);
  }, [isGenerating]);

  // Load active AI connectors on modal open
  useEffect(() => {
    if (!isOpen) return;
    setError(null);

    let isMounted = true;
    async function fetchConnectors() {
      setLoadingConnectors(true);
      try {
        const res = await fetch("/api/ai-connectors");
        if (res.ok) {
          const list: AiConnectorDto[] = await res.json();
          if (isMounted) {
            const active = (list || []).filter((c) => c.isActive);
            setActiveConnectors(active);
            if (active.length > 0) {
              const primary = active[0];
              setSelectedProviderKey(primary.providerKey);
              setSelectedModelId(primary.modelId || "");
            }
          }
        }
      } catch {
        // Fallback silently if connectors API not reachable
      } finally {
        if (isMounted) setLoadingConnectors(false);
      }
    }

    fetchConnectors();
    return () => {
      isMounted = false;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleProviderChange = (pKey: string) => {
    setSelectedProviderKey(pKey);
    const conn = activeConnectors.find((c) => c.providerKey === pKey);
    if (conn && conn.modelId) {
      setSelectedModelId(conn.modelId);
    } else {
      const cat = PROVIDER_CATALOGS[pKey as AiProviderKey];
      setSelectedModelId(cat?.defaultModel || "");
    }
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      setError("Please describe what you want this automation to do.");
      return;
    }
    if (!folderId) {
      setError("Please select or create a folder first.");
      return;
    }

    setIsGenerating(true);
    setError(null);
    setStepIndex(0);

    try {
      const response = await fetch("/api/automations/generate-with-ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          folderId,
          name: name.trim() || undefined,
          prompt: prompt.trim(),
          providerKey: selectedProviderKey || undefined,
          modelId: selectedModelId || undefined,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || data.error || "Failed to generate automation.");
      }

      toast.success(
        "Automation Created!",
        `AI successfully generated "${data.automation.name}". Opening canvas...`
      );
      onSuccess(data.automation.id);
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred while generating the flow.");
    } finally {
      setIsGenerating(false);
    }
  };

  const currentProviderCatalog = selectedProviderKey
    ? PROVIDER_CATALOGS[selectedProviderKey as AiProviderKey]
    : null;

  const settingsAiUrl = `${basePath.replace(/\/automation.*$/, "")}/settings?tab=ai-connectors`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col border border-slate-200 animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100 bg-gradient-to-r from-blue-50/50 via-indigo-50/30 to-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-slate-900">Build with AI</h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-50 text-blue-700 border border-blue-200/60">
                  Instant Generator
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Describe your Instagram sales campaign in plain English and let AI generate the entire flow.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isGenerating}
            className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body Content */}
        <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
          {/* Error Message Banner */}
          {error && (
            <div className="p-3.5 rounded-xl border border-red-200 bg-red-50/80 flex items-start gap-2.5 text-xs text-red-700">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
              <div className="flex-1">
                <span className="font-semibold block">Generation Alert</span>
                <span className="leading-relaxed">{error}</span>
              </div>
            </div>
          )}

          {/* Automation Name (Optional) */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Automation Name <span className="text-slate-400 font-normal">(Optional)</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={isGenerating}
              placeholder="e.g. VIP Sneaker Drop DM Funnel (or let AI name it)"
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
            />
          </div>

          {/* Prompt Box */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-bold text-slate-700">
                Campaign Description <span className="text-red-500">*</span>
              </label>
              <span className="text-[11px] text-slate-400">
                Supports triggers, delays, conditions, and AI agents
              </span>
            </div>
            <textarea
              rows={4}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              disabled={isGenerating}
              placeholder="e.g. When someone comments 'VIP' on my reel, reply publicly, wait 10 seconds, send a private DM with my catalog link, and ask for their email..."
              className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all resize-none leading-relaxed"
            />
          </div>

          {/* Starter Chips */}
          <div>
            <div className="flex items-center gap-1.5 mb-2">
              <Wand2 className="w-3.5 h-3.5 text-blue-600" />
              <span className="text-xs font-bold text-slate-700">Or pick a proven formula:</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {STARTER_PROMPTS.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={isGenerating}
                    onClick={() => {
                      setPrompt(item.text);
                      setError(null);
                    }}
                    className={cn(
                      "flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-all hover:scale-[1.02] active:scale-95 cursor-pointer",
                      item.color
                    )}
                  >
                    <Icon className="w-3 h-3" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Connected LLM Selector */}
          <div className="pt-4 border-t border-slate-100">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Cpu className="w-4 h-4 text-indigo-600" />
                <span className="text-xs font-bold text-slate-800">Connected AI Provider</span>
              </div>
              <a
                href={settingsAiUrl}
                target="_blank"
                rel="noreferrer"
                className="text-xs font-medium text-blue-600 hover:text-blue-700 transition-colors"
              >
                Manage Connectors &rarr;
              </a>
            </div>

            {loadingConnectors ? (
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-400 flex items-center gap-2">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-500" />
                <span>Checking connected AI providers...</span>
              </div>
            ) : activeConnectors.length === 0 ? (
              <div className="p-3.5 rounded-xl border border-amber-200 bg-amber-50/70 text-xs text-amber-800 space-y-1.5">
                <div className="font-semibold flex items-center gap-1.5">
                  <HelpCircle className="w-3.5 h-3.5 text-amber-600" />
                  <span>No Connected AI Provider Found</span>
                </div>
                <p className="text-xs text-amber-700 leading-relaxed">
                  You have not connected an API key yet. Connect your free Groq or OpenAI key in{" "}
                  <a
                    href={settingsAiUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="underline font-bold"
                  >
                    Settings &rarr; AI Connectors
                  </a>{" "}
                  for guaranteed speed, or Instance system fallback will be attempted.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-medium text-slate-500 mb-1">
                    AI Provider
                  </label>
                  <select
                    value={selectedProviderKey}
                    onChange={(e) => handleProviderChange(e.target.value)}
                    disabled={isGenerating}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  >
                    {activeConnectors.map((c) => {
                      const cat = PROVIDER_CATALOGS[c.providerKey as AiProviderKey];
                      return (
                        <option key={c.id} value={c.providerKey}>
                          {cat?.name || c.providerKey.toUpperCase()} (Connected)
                        </option>
                      );
                    })}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-500 mb-1">
                    Model
                  </label>
                  <select
                    value={selectedModelId}
                    onChange={(e) => setSelectedModelId(e.target.value)}
                    disabled={isGenerating}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 truncate"
                  >
                    {currentProviderCatalog?.models.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name}
                      </option>
                    ))}
                    {!currentProviderCatalog && (
                      <option value="">Default Company Model</option>
                    )}
                  </select>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between">
          <div className="text-xs text-slate-500">
            {isGenerating ? (
              <span className="flex items-center gap-2 text-blue-600 font-semibold animate-pulse">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                {GENERATION_STEPS[stepIndex]}
              </span>
            ) : (
              <span>Generates trigger, delays, actions, and auto-routes canvas.</span>
            )}
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isGenerating}
              className="px-4 py-2 text-xs font-semibold rounded-xl text-slate-600 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={isGenerating || !prompt.trim()}
              onClick={handleGenerate}
              className={cn(
                "flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-white shadow-md transition-all active:scale-95 cursor-pointer",
                isGenerating || !prompt.trim()
                  ? "bg-slate-300 cursor-not-allowed shadow-none"
                  : "bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-blue-500/20"
              )}
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Generating Flow...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Generate Automation Flow</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
