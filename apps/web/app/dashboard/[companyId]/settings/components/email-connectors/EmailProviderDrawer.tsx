"use client";

import React, { useState, useEffect } from "react";
import {
  X,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertTriangle,
  Play,
  Lock,
  Trash2,
  Loader2,
  Send,
  Mail,
  ExternalLink,
} from "lucide-react";
import { toast } from "@/lib/toast";
import {
  EmailConnectorDto,
  EmailProviderKey,
  EmailRemoteList,
} from "@instance/types";
import {
  EMAIL_PROVIDER_CATALOGS,
  getEmailProviderCatalog,
} from "@instance/email-connectors";

interface EmailProviderDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  providerKey: EmailProviderKey;
  existingConnector?: EmailConnectorDto;
  onSaved: () => void;
  onDeleted?: () => void;
}

export default function EmailProviderDrawer({
  isOpen,
  onClose,
  providerKey,
  existingConnector,
  onSaved,
  onDeleted,
}: EmailProviderDrawerProps) {
  const meta = getEmailProviderCatalog(providerKey) || {
    key: providerKey,
    name: providerKey,
    tagline: "Third-party email and marketing automation provider",
    category: "smb",
    authFields: {
      apiKeyLabel: "API Key",
      apiKeyPlaceholder: "Enter API key...",
    },
    docUrl: "https://developers.klaviyo.com",
    supportedEntities: ["lists"],
  };

  const [apiKey, setApiKey] = useState("");
  const [showApiKey, setShowApiKey] = useState(false);
  const [apiEndpoint, setApiEndpoint] = useState(existingConnector?.apiEndpoint || "");
  const [defaultListId, setDefaultListId] = useState(existingConnector?.defaultListId || "");
  const [defaultTag, setDefaultTag] = useState(existingConnector?.defaultTag || "");
  const [isDefault, setIsDefault] = useState(existingConnector?.isDefault || false);

  // Verification & Testing State
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationResult, setVerificationResult] = useState<{
    success?: boolean;
    latencyMs?: number;
    error?: string;
  } | null>(null);

  // Remote Lists state
  const [remoteLists, setRemoteLists] = useState<EmailRemoteList[]>([]);
  const [isLoadingLists, setIsLoadingLists] = useState(false);

  // Send Test Lead state
  const [testEmail, setTestEmail] = useState("test-lead@example.com");
  const [isSendingTest, setIsSendingTest] = useState(false);
  const [testResult, setTestResult] = useState<{
    success?: boolean;
    providerContactId?: string;
    error?: string;
  } | null>(null);

  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setApiKey("");
      setApiEndpoint(existingConnector?.apiEndpoint || "");
      setDefaultListId(existingConnector?.defaultListId || "");
      setDefaultTag(existingConnector?.defaultTag || "");
      setIsDefault(existingConnector?.isDefault || false);
      setVerificationResult(
        existingConnector?.lastPingStatus
          ? {
              success: existingConnector.lastPingStatus === "SUCCESS",
              error: existingConnector.lastError || undefined,
            }
          : null
      );
      setTestResult(null);

      if (existingConnector?.id) {
        fetchRemoteLists(existingConnector.id);
      } else {
        setRemoteLists([]);
      }
    }
  }, [isOpen, existingConnector]);

  const fetchRemoteLists = async (connectorId: string) => {
    setIsLoadingLists(true);
    try {
      const res = await fetch(`/api/email-connectors/${connectorId}/lists`);
      if (res.ok) {
        const data = await res.json();
        setRemoteLists(Array.isArray(data) ? data : []);
      }
    } catch {
      // Ignored
    } finally {
      setIsLoadingLists(false);
    }
  };

  const handlePingConnection = async () => {
    if (!apiKey && !existingConnector) {
      toast.warning("API Key required", "Please enter an API key to test connection.");
      return;
    }

    setIsVerifying(true);
    setVerificationResult(null);
    try {
      const res = await fetch("/api/email-connectors/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          providerKey,
          apiKey: apiKey || undefined,
          apiEndpoint: apiEndpoint || undefined,
        }),
      });

      const data = await res.json();
      setVerificationResult(data);
      if (data.success) {
        toast.success(
          "Connection Verified",
          `Connected to ${meta.name} successfully${data.latencyMs ? ` (${data.latencyMs}ms)` : ""}.`
        );
        if (existingConnector?.id) {
          fetchRemoteLists(existingConnector.id);
        }
      } else {
        toast.error("Connection Failed", data.error || "Failed to authenticate with provider.");
      }
    } catch (err: any) {
      setVerificationResult({ success: false, error: err.message });
      toast.error("Network Error", err.message);
    } finally {
      setIsVerifying(false);
    }
  };

  const handleSendTestLead = async () => {
    if (!testEmail || !testEmail.includes("@")) {
      toast.warning("Valid Email Required", "Please enter a valid email address to test.");
      return;
    }

    setIsSendingTest(true);
    setTestResult(null);
    try {
      const res = await fetch("/api/email-connectors/test-lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          connectorId: existingConnector?.id,
          providerKey: !existingConnector?.id ? providerKey : undefined,
          apiKey: apiKey || undefined,
          apiEndpoint: apiEndpoint || undefined,
          targetListId: defaultListId || undefined,
          targetTag: defaultTag || undefined,
          testEmail: testEmail.trim(),
        }),
      });

      const data = await res.json();
      setTestResult(data);
      if (data.success) {
        toast.success(
          "Test Lead Sent!",
          `Lead ${testEmail} landed in ${meta.name}${data.providerContactId ? ` (ID: ${data.providerContactId})` : ""}.`
        );
      } else {
        toast.error("Failed to Send Lead", data.error || "Could not push test lead.");
      }
    } catch (err: any) {
      setTestResult({ success: false, error: err.message });
      toast.error("Error", err.message);
    } finally {
      setIsSendingTest(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!apiKey && !existingConnector) {
      toast.warning("API Key required", "Please enter credentials for this provider.");
      return;
    }

    setIsSaving(true);
    try {
      const res = await fetch("/api/email-connectors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: existingConnector?.id,
          providerKey,
          name: meta.name,
          apiKey: apiKey || undefined,
          apiEndpoint: apiEndpoint || undefined,
          defaultListId: defaultListId || undefined,
          defaultTag: defaultTag || undefined,
          isDefault,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Failed to save email connector.");
      }

      toast.success("Saved", `${meta.name} connector has been configured.`);
      onSaved();
      onClose();
    } catch (err: any) {
      toast.error("Save Error", err.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!existingConnector?.id) return;
    if (!confirm(`Are you sure you want to disconnect ${meta.name}?`)) return;

    setIsDeleting(true);
    try {
      const res = await fetch(`/api/email-connectors/${existingConnector.id}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        throw new Error("Failed to delete connector.");
      }

      toast.success("Disconnected", `${meta.name} has been disconnected.`);
      if (onDeleted) onDeleted();
      onSaved();
      onClose();
    } catch (err: any) {
      toast.error("Delete Error", err.message);
    } finally {
      setIsDeleting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-slate-900/40 backdrop-blur-xs flex justify-end animate-in fade-in duration-200">
      <div className="w-full max-w-lg bg-white h-full shadow-2xl flex flex-col justify-between overflow-y-auto animate-in slide-in-from-right duration-300">
        {/* Header */}
        <div>
          <div className="p-6 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white/95 backdrop-blur-xs z-10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600">
                <Mail className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">{meta.name} Integration</h2>
                <p className="text-xs text-slate-500">{meta.tagline}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSave} className="p-6 space-y-6">
            {/* API Key Field */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-700">
                  {meta.authFields.apiKeyLabel}
                </label>
                <a
                  href={meta.docUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[11px] text-blue-600 hover:underline flex items-center gap-1 font-medium"
                >
                  Get API Key <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              <div className="relative">
                <input
                  type={showApiKey ? "text" : "password"}
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder={existingConnector ? existingConnector.maskedApiKey : meta.authFields.apiKeyPlaceholder}
                  className="w-full text-xs font-mono px-3 py-2 pr-10 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <button
                  type="button"
                  onClick={() => setShowApiKey(!showApiKey)}
                  className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                >
                  {showApiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {existingConnector && !apiKey && (
                <p className="text-[11px] text-slate-400 flex items-center gap-1">
                  <Lock className="w-3 h-3" /> Encrypted key configured. Leave blank to keep existing.
                </p>
              )}
            </div>

            {/* Custom Endpoint (for ActiveCampaign) */}
            {meta.authFields.requiresEndpoint && (
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700">
                  {meta.authFields.endpointLabel || "API URL"}
                </label>
                <input
                  type="text"
                  value={apiEndpoint}
                  onChange={(e) => setApiEndpoint(e.target.value)}
                  placeholder={meta.authFields.endpointPlaceholder || "https://youraccount.api-us1.com"}
                  className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            )}

            {/* Ping Connection Button */}
            <div className="pt-2">
              <button
                type="button"
                onClick={handlePingConnection}
                disabled={isVerifying}
                className="w-full flex items-center justify-center gap-2 py-2 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold transition-colors disabled:opacity-50 cursor-pointer"
              >
                {isVerifying ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" /> Verifying Connection...
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" /> Ping & Verify Connection
                  </>
                )}
              </button>

              {verificationResult && (
                <div
                  className={`mt-3 p-3 rounded-lg text-xs flex items-start gap-2.5 ${
                    verificationResult.success
                      ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                      : "bg-rose-50 text-rose-800 border border-rose-200"
                  }`}
                >
                  {verificationResult.success ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <span className="font-bold">
                      {verificationResult.success ? "Authentication Successful" : "Connection Failed"}
                    </span>
                    <p className="text-[11px] mt-0.5">
                      {verificationResult.error ||
                        `Successfully verified with ${meta.name}${
                          verificationResult.latencyMs ? ` in ${verificationResult.latencyMs}ms` : ""
                        }.`}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Remote List Selection */}
            <div className="space-y-2 border-t border-slate-100 pt-4">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-700">Default Target Audience / List</label>
                {isLoadingLists && <Loader2 className="w-3 h-3 animate-spin text-slate-400" />}
              </div>
              <p className="text-[11px] text-slate-500">
                Incoming leads will be routed to this list unless overridden on a specific automation node.
              </p>

              {remoteLists.length > 0 ? (
                <select
                  value={defaultListId}
                  onChange={(e) => setDefaultListId(e.target.value)}
                  className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select a default list...</option>
                  {remoteLists.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.name} {l.memberCount !== undefined ? `(${l.memberCount} members)` : ""}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  value={defaultListId}
                  onChange={(e) => setDefaultListId(e.target.value)}
                  placeholder="e.g. Master Newsletter or List ID"
                  className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              )}
            </div>

            {/* Default Tag */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700">Default Lead Tag (Optional)</label>
              <input
                type="text"
                value={defaultTag}
                onChange={(e) => setDefaultTag(e.target.value)}
                placeholder="e.g. instagram_lead"
                className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Set as Default Connector */}
            <div className="flex items-center gap-2 pt-1">
              <input
                type="checkbox"
                id="isDefaultConnector"
                checked={isDefault}
                onChange={(e) => setIsDefault(e.target.checked)}
                className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 border-slate-300 cursor-pointer"
              />
              <label htmlFor="isDefaultConnector" className="text-xs font-semibold text-slate-700 cursor-pointer">
                Set as company-wide default email provider
              </label>
            </div>

            {/* Test Lead Section */}
            <div className="border-t border-slate-100 pt-4 space-y-2">
              <label className="text-xs font-bold text-slate-700">Send Test Contact</label>
              <p className="text-[11px] text-slate-500">
                Push a sample contact right now to confirm it lands in your live dashboard.
              </p>
              <div className="flex items-center gap-2">
                <input
                  type="email"
                  value={testEmail}
                  onChange={(e) => setTestEmail(e.target.value)}
                  placeholder="tester@example.com"
                  className="flex-1 text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  type="button"
                  onClick={handleSendTestLead}
                  disabled={isSendingTest}
                  className="px-3 py-2 bg-blue-50 hover:bg-blue-100 text-blue-600 font-semibold text-xs rounded-lg flex items-center gap-1.5 transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {isSendingTest ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                  Send Lead
                </button>
              </div>

              {testResult && (
                <div
                  className={`p-2.5 rounded-lg text-xs flex items-center gap-2 ${
                    testResult.success
                      ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                      : "bg-rose-50 text-rose-800 border border-rose-200"
                  }`}
                >
                  {testResult.success ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                  )}
                  <span className="truncate">
                    {testResult.success
                      ? `Delivered successfully! ${testResult.providerContactId ? `ID: ${testResult.providerContactId}` : ""}`
                      : testResult.error || "Failed to deliver test lead."}
                  </span>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="border-t border-slate-100 pt-6 flex items-center justify-between gap-3">
              {existingConnector ? (
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={isDeleting}
                  className="px-3 py-2 text-rose-600 hover:bg-rose-50 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  {isDeleting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
                  Disconnect
                </button>
              ) : <div />}

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {isSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  Save Connector
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
