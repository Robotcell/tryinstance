"use client";

import React from "react";
import {
  Mail,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  ChevronRight,
  Sparkles,
  Zap,
} from "lucide-react";
import { EmailConnectorDto, EmailProviderKey } from "@instance/types";
import { EMAIL_PROVIDER_CATALOGS } from "@instance/email-connectors";

interface EmailProviderGalleryProps {
  connectors: EmailConnectorDto[];
  onOpenDrawer: (providerKey: EmailProviderKey, connector?: EmailConnectorDto) => void;
}

export default function EmailProviderGallery({
  connectors,
  onOpenDrawer,
}: EmailProviderGalleryProps) {
  const providerKeys: EmailProviderKey[] = [
    "klaviyo",
    "mailchimp",
    "kit",
    "flodesk",
    "activecampaign",
  ];

  const getConnectorForProvider = (key: EmailProviderKey) => {
    return connectors.find((c) => c.providerKey === key);
  };

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-base font-bold text-slate-900">Supported Email Marketing & CRM Providers</h3>
        <p className="text-xs text-slate-500">
          Connect your marketing tools to instantly push captured Instagram leads into your live lists and automated workflows.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {providerKeys.map((key) => {
          const meta = EMAIL_PROVIDER_CATALOGS[key];
          if (!meta) return null;
          const connector = getConnectorForProvider(key);
          const isConnected = Boolean(connector?.isActive);
          const isError = connector?.lastPingStatus === "FAILED";

          return (
            <div
              key={key}
              onClick={() => onOpenDrawer(key, connector)}
              className={`p-5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between hover:shadow-md relative overflow-hidden group ${
                isConnected
                  ? "border-blue-200 bg-blue-50/20 hover:border-blue-300"
                  : "border-slate-200 bg-white hover:border-slate-300"
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm ${
                        isConnected
                          ? "bg-blue-600 text-white"
                          : "bg-slate-100 text-slate-600 group-hover:bg-slate-200"
                      }`}
                    >
                      <Mail className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                        {meta.name}
                        {connector?.isDefault && (
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-blue-100 text-blue-700">
                            Default
                          </span>
                        )}
                      </h4>
                      <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                        {meta.category}
                      </span>
                    </div>
                  </div>

                  {isConnected ? (
                    isError ? (
                      <span className="flex items-center gap-1 text-[11px] font-semibold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full border border-rose-200">
                        <AlertCircle className="w-3 h-3" /> Error
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-[11px] font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                        <CheckCircle2 className="w-3 h-3" /> Connected
                      </span>
                    )
                  ) : (
                    <span className="text-[11px] font-medium text-slate-400 bg-slate-50 px-2 py-0.5 rounded-full border border-slate-100">
                      Not Configured
                    </span>
                  )}
                </div>

                <p className="text-xs text-slate-600 mb-4 line-clamp-2">
                  {meta.tagline}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs font-semibold text-blue-600 flex items-center gap-1 group-hover:gap-1.5 transition-all">
                  {isConnected ? "Manage Settings" : "Configure Connection"}
                  <ChevronRight className="w-3.5 h-3.5" />
                </span>

                {connector?.defaultListId && (
                  <span className="text-[11px] text-slate-400 truncate max-w-[140px]">
                    List: {connector.defaultListId}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
