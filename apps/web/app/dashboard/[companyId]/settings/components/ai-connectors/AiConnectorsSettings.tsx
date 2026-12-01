"use client";

import React, { useState, useEffect } from "react";
import {
  Cpu,
  Layers,
  BarChart3,
  ShieldCheck,
  RefreshCw,
} from "lucide-react";
import { AiConnectorDto, AiProviderKey } from "@instance/types";
import ProviderGallery from "./ProviderGallery";
import ProviderDrawer from "./ProviderDrawer";
import FallbackStrategyTab from "./FallbackStrategyTab";
import TelemetryTab from "./TelemetryTab";

type SubTab = "providers" | "fallback" | "telemetry";

export default function AiConnectorsSettings() {
  const [activeSubTab, setActiveSubTab] = useState<SubTab>("providers");
  const [connectors, setConnectors] = useState<AiConnectorDto[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Drawer state
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [drawerProviderKey, setDrawerProviderKey] = useState<AiProviderKey>("openai");
  const [drawerExistingConnector, setDrawerExistingConnector] = useState<AiConnectorDto | undefined>(undefined);

  const loadConnectors = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/ai-connectors");
      if (res.ok) {
        const data = await res.json();
        setConnectors(data);
      }
    } catch {
      // Graceful error handling
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadConnectors();
  }, []);

  const handleOpenDrawer = (providerKey: AiProviderKey, connector?: AiConnectorDto) => {
    setDrawerProviderKey(providerKey);
    setDrawerExistingConnector(connector);
    setIsDrawerOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Sub-navigation pill track */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 pb-4">
        <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-2xl border border-slate-200/60">
          <button
            type="button"
            onClick={() => setActiveSubTab("providers")}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeSubTab === "providers"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Cpu className="w-4 h-4 text-violet-600" />
            AI Providers ({connectors.filter((c) => c.isActive).length})
          </button>

          <button
            type="button"
            onClick={() => setActiveSubTab("fallback")}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeSubTab === "fallback"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            Failover & Handoff
          </button>

          <button
            type="button"
            onClick={() => setActiveSubTab("telemetry")}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeSubTab === "telemetry"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <BarChart3 className="w-4 h-4 text-blue-600" />
            Cost & Telemetry
          </button>
        </div>

        <button
          type="button"
          onClick={loadConnectors}
          disabled={isLoading}
          className="text-xs text-slate-500 hover:text-slate-800 flex items-center gap-1 cursor-pointer transition-colors"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? "animate-spin" : ""}`} />
          Refresh Connectors
        </button>
      </div>

      {/* Subtab content */}
      {activeSubTab === "providers" && (
        <ProviderGallery connectors={connectors} onOpenDrawer={handleOpenDrawer} />
      )}

      {activeSubTab === "fallback" && (
        <FallbackStrategyTab connectors={connectors} />
      )}

      {activeSubTab === "telemetry" && (
        <TelemetryTab />
      )}

      {/* Configuration slide-over drawer */}
      <ProviderDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        providerKey={drawerProviderKey}
        existingConnector={drawerExistingConnector}
        onSaved={loadConnectors}
        onDeleted={loadConnectors}
      />
    </div>
  );
}
