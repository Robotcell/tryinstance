"use client";

import React, { useState, useEffect } from "react";
import {
  Gauge,
  Coins,
  BarChart3,
  Clock,
  ArrowDownRight,
  RefreshCw,
  CheckCircle2,
} from "lucide-react";
import { AiTelemetrySummaryDto } from "@instance/types";
import { PROVIDER_CATALOGS } from "@instance/ai-connectors";

export default function TelemetryTab() {
  const [telemetry, setTelemetry] = useState<AiTelemetrySummaryDto | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadTelemetry = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/ai-connectors/telemetry");
      if (res.ok) {
        const data = await res.json();
        setTelemetry(data);
      }
    } catch {
      // Graceful error state
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadTelemetry();
  }, []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-bold text-slate-900">
            Cost, Latency & Token Telemetry
          </h3>
          <p className="text-xs text-slate-500">
            Real-time inference speed, token consumption, and failover event history.
          </p>
        </div>
        <button
          type="button"
          onClick={loadTelemetry}
          disabled={isLoading}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer shadow-sm transition-colors"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? "animate-spin" : ""}`} />
          Refresh Stats
        </button>
      </div>

      {/* Top 4 KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 bg-white border border-slate-200/80 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider">Inbound Tokens</span>
            <BarChart3 className="w-4 h-4 text-blue-600" />
          </div>
          <span className="text-xl font-extrabold text-slate-900 font-mono">
            {(telemetry?.totalInboundTokens || 0).toLocaleString()}
          </span>
          <span className="text-[10px] text-slate-400 block mt-0.5">Prompt context & history</span>
        </div>

        <div className="p-4 bg-white border border-slate-200/80 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider">Outbound Tokens</span>
            <BarChart3 className="w-4 h-4 text-violet-600" />
          </div>
          <span className="text-xl font-extrabold text-slate-900 font-mono">
            {(telemetry?.totalOutboundTokens || 0).toLocaleString()}
          </span>
          <span className="text-[10px] text-slate-400 block mt-0.5">Generated DM messages</span>
        </div>

        <div className="p-4 bg-white border border-slate-200/80 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider">Estimated Spend</span>
            <Coins className="w-4 h-4 text-emerald-600" />
          </div>
          <span className="text-xl font-extrabold text-slate-900 font-mono">
            ${(telemetry?.totalEstimatedCost || 0).toFixed(4)}
          </span>
          <span className="text-[10px] text-slate-400 block mt-0.5">Wholesale API billing</span>
        </div>

        <div className="p-4 bg-white border border-slate-200/80 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider">Average Speed</span>
            <Gauge className="w-4 h-4 text-amber-500" />
          </div>
          <span className="text-xl font-extrabold text-slate-900 font-mono">
            {telemetry?.averageLatencyMs || 0}ms
          </span>
          <span className="text-[10px] text-slate-400 block mt-0.5">Round-trip token latency</span>
        </div>
      </div>

      {/* Provider Breakdown Table */}
      <div className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-sm">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
            Provider Performance Breakdown
          </h4>
          <span className="text-[11px] text-slate-400">
            {telemetry?.providerStats?.length || 0} active providers tracked
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/70 border-b border-slate-100 text-slate-500 font-bold uppercase text-[10px] tracking-wider">
              <tr>
                <th className="py-2.5 px-4">Provider</th>
                <th className="py-2.5 px-4">Total Requests</th>
                <th className="py-2.5 px-4">Average Latency</th>
                <th className="py-2.5 px-4">Error Rate</th>
                <th className="py-2.5 px-4 text-right">Est. Cost</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {(!telemetry?.providerStats || telemetry.providerStats.length === 0) ? (
                <tr>
                  <td colSpan={5} className="py-6 text-center text-slate-400 text-xs">
                    No execution events recorded yet. Connect a provider and test chat to generate telemetry.
                  </td>
                </tr>
              ) : (
                telemetry.providerStats.map((stat) => {
                  const meta = PROVIDER_CATALOGS[stat.providerKey];
                  return (
                    <tr key={stat.providerKey} className="hover:bg-slate-50/50">
                      <td className="py-3 px-4 font-bold text-slate-900">
                        {meta?.name || (stat.providerKey.startsWith("custom") ? "Custom Provider" : stat.providerKey)}
                      </td>
                      <td className="py-3 px-4 font-mono">{stat.totalRequests}</td>
                      <td className="py-3 px-4 font-mono">{stat.averageLatencyMs}ms</td>
                      <td className="py-3 px-4">
                        <span
                          className={`font-semibold ${
                            stat.errorRate > 0 ? "text-rose-600" : "text-emerald-600"
                          }`}
                        >
                          {stat.errorRate}%
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-bold text-slate-900">
                        ${stat.estimatedCost.toFixed(4)}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Failover Events Log */}
      <div className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-sm">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
            <ArrowDownRight className="w-4 h-4 text-blue-600" />
            Recent Failover Audit Log
          </h4>
          <span className="text-[11px] text-slate-400">
            {telemetry?.recentFailovers?.length || 0} events
          </span>
        </div>

        <div className="p-4">
          {(!telemetry?.recentFailovers || telemetry.recentFailovers.length === 0) ? (
            <p className="text-xs text-slate-400 text-center py-4">
              Zero failover incidents. All requests resolved on their primary tier without timeouts.
            </p>
          ) : (
            <div className="space-y-2">
              {telemetry.recentFailovers.map((f) => (
                <div
                  key={f.id}
                  className="p-3 bg-slate-50 rounded-xl border border-slate-200/70 flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-rose-700 uppercase tracking-wider text-[10px]">
                      Cascaded:
                    </span>
                    <span className="font-semibold text-slate-900">{f.fromProvider}</span>
                    <ArrowDownRight className="w-3.5 h-3.5 text-slate-400" />
                    <span className="font-bold text-emerald-700">{f.toProvider}</span>
                    <span className="font-mono text-[10px] text-slate-500">({f.toModel})</span>
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono">
                    {new Date(f.timestamp).toLocaleTimeString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
