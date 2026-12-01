"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import BasicInformation from "./components/BasicInformation";
import SalesPromptSettings from "./components/SalesPromptSettings";
import RoleManagement from "./components/RoleManagement";
import PipelineSettings from "./components/PipelineSettings";
import AiConnectorsSettings from "./components/ai-connectors/AiConnectorsSettings";
import EmailConnectorsSettings from "./components/email-connectors/EmailConnectorsSettings";
import IcebreakerSettings from "./components/IcebreakerSettings";
import ApiKeysSettings from "./components/ApiKeysSettings";
import WebhooksSettings from "./components/WebhooksSettings";
import { usePostHog } from "posthog-js/react";

type SettingsTab = "basic" | "salesPrompt" | "role" | "pipeline" | "aiConnectors" | "emailConnectors" | "icebreakers" | "apiKeys" | "webhooks";

const SETTINGS_TABS = [
  { id: "basic", labelKey: "tabs.basic" },
  { id: "salesPrompt", labelKey: "tabs.salesPrompt" },
  { id: "role", labelKey: "tabs.roles" },
  { id: "pipeline", labelKey: "tabs.pipeline" },
  { id: "aiConnectors", labelKey: "tabs.aiConnectors" },
  { id: "emailConnectors", labelKey: "tabs.emailConnectors" },
  { id: "icebreakers", labelKey: "tabs.icebreakers" },
  { id: "apiKeys", labelKey: "tabs.apiKeys" },
  { id: "webhooks", labelKey: "tabs.webhooks" },
] as const;

interface SettingsContentProps {
  userEmail?: string;
  userRole?: string;
}

export default function SettingsContent({
  userEmail = "",
  userRole = "Admin",
}: SettingsContentProps) {
  const t = useTranslations("settings");
  const [activeTab, setActiveTab] = useState<SettingsTab>("basic");
  const posthog = usePostHog();

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto space-y-6">
      {/* Settings Page Header (Wharf style) */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between pb-5 border-b border-slate-200/70 gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight font-display">
            {t("title")}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            {t("subtitle")}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {userEmail && <span className="text-xs text-slate-500 font-medium">{userEmail}</span>}
          <span className="text-[10px] uppercase font-bold tracking-wider px-2.5 py-0.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700">
            {userRole}
          </span>
        </div>
      </header>

      {/* Segmented Tab Navigation (Wharf / Rapport style) */}
      <div className="w-full overflow-x-auto custom-scrollbar pb-1">
        <div className="seg-track p-1 inline-flex flex-nowrap min-w-max">
          {SETTINGS_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0 ${activeTab === tab.id
                ? "seg-pill-active"
                : "text-slate-600 hover:text-slate-900"
                }`}
            >
              {t(tab.labelKey)}
            </button>
          ))}
        </div>
      </div>

      {/* Main Settings Panel */}
      <section className="glass-panel p-6 sm:p-8">
        {activeTab === "basic" && <BasicInformation />}
        {activeTab === "salesPrompt" && <SalesPromptSettings />}
        {activeTab === "role" && <RoleManagement userRole={userRole} />}
        {activeTab === "pipeline" && <PipelineSettings />}
        {activeTab === "aiConnectors" && <AiConnectorsSettings />}
        {activeTab === "emailConnectors" && <EmailConnectorsSettings />}
        {activeTab === "icebreakers" && <IcebreakerSettings />}
        {activeTab === "apiKeys" && <ApiKeysSettings />}
        {activeTab === "webhooks" && <WebhooksSettings />}
      </section>
    </div>
  );
}
