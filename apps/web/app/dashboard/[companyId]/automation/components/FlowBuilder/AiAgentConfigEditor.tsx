"use client";

import { useState, useEffect } from "react";
import {
  Bot,
  Sparkles,
  Sliders,
  ShieldAlert,
  HelpCircle,
} from "lucide-react";
import { toast } from "@/lib/toast";
import { AiAgentNodeConfig } from "@/lib/automation/ai-agent-types";
import {
  AgentSetupTab,
  AgentHandoffTab,
  AgentObjectionsTab,
  AgentSimulatorTab,
} from "./ai-agent/tabs";

interface AiAgentConfigEditorProps {
  config: AiAgentNodeConfig;
  setConfig: (next: AiAgentNodeConfig) => void;
  availableCompanyTags: string[];
  availableCompanyStatuses: string[];
}

export default function AiAgentConfigEditor({
  config,
  setConfig,
  availableCompanyTags,
  availableCompanyStatuses,
}: AiAgentConfigEditorProps) {
  const [openAccordion, setOpenAccordion] = useState<string | null>("video");
  const [isUploading, setIsUploading] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Tab navigation state
  const [activeTab, setActiveTab] = useState<'setup' | 'handoff' | 'objections' | 'simulator'>('setup');

  // Handoff keywords input states
  const [newExitKeyword, setNewExitKeyword] = useState('');
  const [newVipKeyword, setNewVipKeyword] = useState('');

  // Objection form states
  const [newObjQuestion, setNewObjQuestion] = useState('');
  const [newObjAnswer, setNewObjAnswer] = useState('');
  const [newObjAngle, setNewObjAngle] = useState('');
  const [newObjAsset, setNewObjAsset] = useState('');
  const [audienceLists, setAudienceLists] = useState<Array<{ id: string; name: string; color: string; totalContacts: number }>>([]);

  useEffect(() => {
    fetch('/api/audience-lists')
      .then((r) => r.json())
      .then((data) => {
        const lists = Array.isArray(data) ? data : (data?.lists || []);
        setAudienceLists(lists);
      })
      .catch(() => { });
  }, []);

  // Simulator states
  const [simMessages, setSimMessages] = useState<Array<{ sender: 'user' | 'ai'; text: string; time: string }>>([
    { sender: 'ai', text: 'Hey there! Thanks for reaching out. How can I help you today?', time: 'Just now' },
  ]);
  const [simInput, setSimInput] = useState('');
  const [simTyping, setSimTyping] = useState(false);
  const [simTelemetry, setSimTelemetry] = useState<{
    activeSetup: string;
    detectedIntent: string;
    deployedLink: string | null;
    latency: string;
    recommendedRoute: string;
  }>({
    activeSetup: 'AI Agent Prompt',
    detectedIntent: 'NORMAL_GREETING',
    deployedLink: null,
    latency: '340ms',
    recommendedRoute: 'Default Handoff',
  });

  const replyDelay = config.replyDelaySeconds ?? 5;
  const adjustDelay = (delta: number) => {
    const next = Math.min(120, Math.max(1, replyDelay + delta));
    setConfig({ ...config, replyDelaySeconds: next });
  };

  const assets = config.assets || {};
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

  const handleFileUpload = async (file: File, folder: string, uploadKey: string, onUploaded: (url: string) => void) => {
    if (!file) return;
    if (file.size > 50 * 1024 * 1024) {
      setUploadError("File size exceeds 50MB limit");
      return;
    }

    setIsUploading(uploadKey);
    setUploadError(null);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", folder);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || err.message || "Upload failed");
      }

      const data = await res.json();
      if (data?.url) {
        onUploaded(data.url);
      }
    } catch (err: any) {
      setUploadError(err.message || "Failed to upload file");
    } finally {
      setIsUploading(null);
    }
  };

  const insertToken = (token: string) => {
    const current = config.nodePrompt || "";
    setConfig({ ...config, nodePrompt: current ? `${current} ${token}` : token });
  };

  const handleSimulatorSend = async (overrideText?: string) => {
    const textToSend = (overrideText || simInput).trim();
    if (!textToSend || simTyping) return;

    const userMsg = { sender: 'user' as const, text: textToSend, time: 'Just now' };
    const currentMessages = [...simMessages, userMsg];
    setSimMessages(currentMessages);
    setSimInput('');
    setSimTyping(true);

    try {
      const history = currentMessages.map((m) => ({
        role: m.sender === 'user' ? ('user' as const) : ('assistant' as const),
        content: m.text,
      }));

      const draftSettings = {
        salesPrompt: config.nodePrompt || config.prompt || '',
        nodePrompt: config.nodePrompt || config.prompt || '',
        prompt: config.nodePrompt || config.prompt || '',
        masterAssets: config.assets,
        assets: config.assets,
        objectionPlaybook: config.objectionPlaybook,
        exitIntent: config.exitIntent,
        vipEscalation: config.vipEscalation,
        contactCapturePolicy: config.contactCapture,
        targetAudienceListId: config.targetAudienceListId,
        overrideAiRouting: config.overrideAiRouting,
        overrideProviderKey: config.overrideProviderKey,
        overrideModelId: config.overrideModelId,
        fallbackProviderKey: config.fallbackProviderKey,
        fallbackModelId: config.fallbackModelId,
      };

      const res = await fetch('/api/company/sales-prompt/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: textToSend,
          history,
          draftSettings,
        }),
      });

      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.message || `Simulation failed (${res.status})`);
      }

      const data = await res.json();
      const reply = data.reply || 'No reply generated.';

      setSimMessages((prev) => [
        ...prev,
        { sender: 'ai' as const, text: reply, time: 'Just now' },
      ]);

      if (data.telemetry) {
        setSimTelemetry({
          activeSetup: data.telemetry.activeSetup || 'Node Prompt',
          detectedIntent: data.telemetry.detectedIntent || 'General Inbound',
          deployedLink: data.telemetry.deployedLink || null,
          latency: `${data.telemetry.latencyMs || 250}ms`,
          recommendedRoute: data.telemetry.recommendedRoute || 'Continue DM Flow',
        });
      }
    } catch (err: any) {
      toast.error('Simulation Failed', err.message || 'Could not run simulator test.');
      setSimMessages((prev) => [
        ...prev,
        { sender: 'ai' as const, text: `[Simulation Error]: ${err.message || 'Could not generate reply.'}`, time: 'Just now' },
      ]);
    } finally {
      setSimTyping(false);
    }
  };

  const toggleAccordion = (section: string) => {
    setOpenAccordion(openAccordion === section ? null : section);
  };

  return (
    <div className="space-y-5">
      {/* 1. Header & Overview Card */}
      <div className="p-4 bg-violet-50/80 border border-violet-200/80 rounded-2xl space-y-2">
        <div className="flex items-center gap-2 text-violet-900 font-bold text-sm">
          <div className="p-2 bg-violet-100 rounded-xl text-violet-700">
            <Bot className="w-4 h-4" />
          </div>
          <span>AI Sales Agent Handoff</span>
          <Sparkles className="w-3.5 h-3.5 text-violet-500" />
        </div>
        <p className="text-xs text-violet-800 leading-relaxed">
          Converts deterministic funnel prospects into an autonomous conversational sales experience.
        </p>
        <div className="p-2.5 bg-white/80 border border-violet-200/60 rounded-xl text-[11px] text-violet-700 font-medium">
          Once this step runs, static nodes stop and the AI takes over future direct messages.
        </div>
      </div>

      {/* Subsystem Navigation Tabs */}
      <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl overflow-x-auto">
        {[
          { id: 'setup', label: 'Setup', icon: Sliders },
          { id: 'handoff', label: 'Exit & VIP', icon: ShieldAlert },
          { id: 'objections', label: 'Objections & FAQ', icon: HelpCircle },
          { id: 'simulator', label: 'Simulator', icon: Bot },
        ].map((t) => {
          const Icon = t.icon;
          const isActive = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id as any)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${isActive
                ? "bg-white text-violet-700 shadow-xs"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/60"
                }`}
            >
              <Icon className={`w-3.5 h-3.5 ${isActive ? "text-violet-600" : "text-slate-500"}`} />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>


      {activeTab === 'setup' && (
        <AgentSetupTab
          config={config}
          setConfig={setConfig}
          availableCompanyTags={availableCompanyTags}
          availableCompanyStatuses={availableCompanyStatuses}
          audienceLists={audienceLists}
          openAccordion={openAccordion}
          toggleAccordion={toggleAccordion}
          isUploading={isUploading}
          uploadError={uploadError}
          setUploadError={setUploadError}
          handleFileUpload={handleFileUpload}
        />
      )}

      {activeTab === 'handoff' && (
        <AgentHandoffTab
          config={config}
          setConfig={setConfig}
          newExitKeyword={newExitKeyword}
          setNewExitKeyword={setNewExitKeyword}
          newVipKeyword={newVipKeyword}
          setNewVipKeyword={setNewVipKeyword}
          availableCompanyStatuses={availableCompanyStatuses}
          availableCompanyTags={availableCompanyTags}
        />
      )}

      {activeTab === 'objections' && (
        <AgentObjectionsTab
          config={config}
          setConfig={setConfig}
          newObjQuestion={newObjQuestion}
          setNewObjQuestion={setNewObjQuestion}
          newObjAnswer={newObjAnswer}
          setNewObjAnswer={setNewObjAnswer}
          newObjAngle={newObjAngle}
          setNewObjAngle={setNewObjAngle}
          newObjAsset={newObjAsset}
          setNewObjAsset={setNewObjAsset}
        />
      )}

      {activeTab === 'simulator' && (
        <AgentSimulatorTab
          simMessages={simMessages}
          setSimMessages={setSimMessages}
          simInput={simInput}
          setSimInput={setSimInput}
          simTyping={simTyping}
          simTelemetry={simTelemetry}
          setSimTelemetry={setSimTelemetry}
          handleSimulatorSend={handleSimulatorSend}
        />
      )}
    </div>
  );
}
