"use client";

import { useState, useEffect } from "react";
import {
  Download,
  X,
  Check,
  FileSpreadsheet,
  Mail,
  Phone,
  Database,
  Loader2,
  Send,
  ExternalLink,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "@/lib/toast";
import { EmailConnectorDto, EmailRemoteList } from "@instance/types";

interface Contact {
  id: string;
  username: string;
  instagramAccountId: string;
  instagramUserId: string;
  emails: string[];
  phoneNumbers: string[];
  primaryEmail: string | null;
  primaryPhone: string | null;
  folderName?: string | null;
  automationName?: string | null;
  source?: string | null;
  audienceLists?: Array<{ id: string; name: string; color: string }>;
  primaryAudienceList?: { id: string; name: string; color: string } | null;
  createdAt: string;
}

interface ExportConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  contacts: Contact[];
  totalCount?: number;
  activeListName?: string;
  activeFiltersText?: string;
  onFetchAllForExport?: () => Promise<Contact[]>;
}

interface ExportColumn {
  id: string;
  label: string;
  getValue: (c: Contact) => string;
}

const AVAILABLE_COLUMNS: ExportColumn[] = [
  { id: "username", label: "Instagram Handle", getValue: (c) => `@${c.username || ""}` },
  { id: "primaryEmail", label: "Primary Email", getValue: (c) => c.primaryEmail || (c.emails?.[0] ?? "") },
  { id: "allEmails", label: "All Emails", getValue: (c) => (c.emails || []).join("; ") },
  { id: "primaryPhone", label: "Primary Phone", getValue: (c) => c.primaryPhone || (c.phoneNumbers?.[0] ?? "") },
  { id: "allPhones", label: "All Phone Numbers", getValue: (c) => (c.phoneNumbers || []).join("; ") },
  { id: "audienceList", label: "Audience List", getValue: (c) => c.primaryAudienceList?.name || c.audienceLists?.map((l) => l.name).join(", ") || "General Inbound" },
  { id: "automation", label: "Automation Name", getValue: (c) => c.automationName || "" },
  { id: "folder", label: "Automation Folder", getValue: (c) => c.folderName || "" },
  { id: "source", label: "Origin Source", getValue: (c) => c.source || "" },
  { id: "instagramUserId", label: "Instagram User ID", getValue: (c) => c.instagramUserId || "" },
  { id: "createdAt", label: "Date Captured", getValue: (c) => new Date(c.createdAt).toLocaleDateString() },
];

export default function ExportConfigModal({
  isOpen,
  onClose,
  contacts,
  totalCount,
  activeListName,
  activeFiltersText,
  onFetchAllForExport,
}: ExportConfigModalProps) {
  const [destinationMode, setDestinationMode] = useState<"file" | "provider">("file");
  const [fileFormat, setFileFormat] = useState<"csv" | "excel">("csv");

  const [selectedColumnIds, setSelectedColumnIds] = useState<string[]>([
    "username",
    "primaryEmail",
    "primaryPhone",
    "audienceList",
    "automation",
    "createdAt",
  ]);
  const [isExporting, setIsExporting] = useState(false);

  // Email Connectors State
  const [connectors, setConnectors] = useState<EmailConnectorDto[]>([]);
  const [selectedConnectorId, setSelectedConnectorId] = useState<string>("");
  const [remoteLists, setRemoteLists] = useState<EmailRemoteList[]>([]);
  const [selectedRemoteListId, setSelectedRemoteListId] = useState<string>("");
  const [isLoadingLists, setIsLoadingLists] = useState(false);
  const [bulkResult, setBulkResult] = useState<{
    total?: number;
    succeeded?: number;
    failed?: number;
    errors?: string[];
  } | null>(null);

  useEffect(() => {
    if (isOpen) {
      setBulkResult(null);
      fetch("/api/email-connectors")
        .then((r) => (r.ok ? r.json() : []))
        .then((data) => {
          const list = Array.isArray(data) ? data : [];
          setConnectors(list);
          if (list.length > 0) {
            const defaultConn = list.find((c: EmailConnectorDto) => c.isDefault) || list[0];
            setSelectedConnectorId(defaultConn.id);
            if (defaultConn.defaultListId) {
              setSelectedRemoteListId(defaultConn.defaultListId);
            }
          }
        })
        .catch(() => {});
    }
  }, [isOpen]);

  useEffect(() => {
    if (selectedConnectorId) {
      setIsLoadingLists(true);
      fetch(`/api/email-connectors/${selectedConnectorId}/lists`)
        .then((r) => (r.ok ? r.json() : []))
        .then((lists) => {
          setRemoteLists(Array.isArray(lists) ? lists : []);
        })
        .catch(() => {})
        .finally(() => setIsLoadingLists(false));
    } else {
      setRemoteLists([]);
    }
  }, [selectedConnectorId]);

  if (!isOpen) return null;

  const effectiveCount = totalCount !== undefined ? totalCount : contacts.length;

  const toggleColumn = (id: string) => {
    setSelectedColumnIds((prev) =>
      prev.includes(id) ? prev.filter((colId) => colId !== id) : [...prev, id]
    );
  };

  const applyPreset = (preset: "email" | "phone" | "all") => {
    if (preset === "email") {
      setSelectedColumnIds(["username", "primaryEmail", "audienceList", "automation", "createdAt"]);
    } else if (preset === "phone") {
      setSelectedColumnIds(["username", "primaryPhone", "audienceList", "automation", "createdAt"]);
    } else if (preset === "all") {
      setSelectedColumnIds(AVAILABLE_COLUMNS.map((c) => c.id));
    }
  };

  const handleDownloadFile = async () => {
    if (selectedColumnIds.length === 0 || effectiveCount === 0 || isExporting) return;

    setIsExporting(true);
    try {
      let exportItems = contacts;
      if (onFetchAllForExport) {
        exportItems = await onFetchAllForExport();
      }
      if (exportItems.length === 0) return;

      const columnsToExport = AVAILABLE_COLUMNS.filter((col) =>
        selectedColumnIds.includes(col.id)
      );

      const delimiter = fileFormat === "excel" ? "\t" : ",";
      const headers = columnsToExport.map((col) => `"${col.label.replace(/"/g, '""')}"`);
      const rows = exportItems.map((c) =>
        columnsToExport.map((col) => `"${(col.getValue(c) || "").replace(/"/g, '""')}"`).join(delimiter)
      );

      const content = [headers.join(delimiter), ...rows].join("\n");
      const mimeType = fileFormat === "excel" ? "application/vnd.ms-excel;charset=utf-8;" : "text/csv;charset=utf-8;";
      const blob = new Blob([content], { type: mimeType });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      const cleanListName = (activeListName || "audience-contacts").toLowerCase().replace(/[^a-z0-9]/g, "-");
      const extension = fileFormat === "excel" ? "xls" : "csv";
      link.setAttribute("href", url);
      link.setAttribute("download", `${cleanListName}-export.${extension}`);
      link.style.visibility = "hidden";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success("Export Complete", `Exported ${exportItems.length} contacts to ${fileFormat.toUpperCase()}.`);
      onClose();
    } catch (err) {
      console.error("Failed to export audience contacts:", err);
      toast.error("Export Failed", "Could not generate export file.");
    } finally {
      setIsExporting(false);
    }
  };

  const handleBulkExportToProvider = async () => {
    if (!selectedConnectorId || isExporting) return;

    setIsExporting(true);
    setBulkResult(null);
    try {
      let exportItems = contacts;
      if (onFetchAllForExport) {
        exportItems = await onFetchAllForExport();
      }

      const formattedContacts = exportItems
        .filter((c) => Boolean(c.primaryEmail || c.emails?.[0]))
        .map((c) => ({
          email: c.primaryEmail || c.emails[0],
          phone: c.primaryPhone || c.phoneNumbers?.[0] || undefined,
          username: c.username || undefined,
        }));

      if (formattedContacts.length === 0) {
        toast.warning("No Emails Found", "No contacts in this selection have an email address.");
        setIsExporting(false);
        return;
      }

      const res = await fetch("/api/email-connectors/bulk-export", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          connectorId: selectedConnectorId,
          targetListId: selectedRemoteListId || undefined,
          contacts: formattedContacts,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Bulk export failed.");
      }

      const data = await res.json();
      setBulkResult(data);
      toast.success(
        "Bulk Export Complete",
        `Successfully pushed ${data.succeeded} of ${data.total} contacts to email provider.`
      );
    } catch (err: any) {
      toast.error("Export Error", err.message);
    } finally {
      setIsExporting(false);
    }
  };

  const selectedConnector = connectors.find((c) => c.id === selectedConnectorId);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-lg w-full overflow-hidden space-y-0">
        {/* Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shadow-xs">
              <FileSpreadsheet size={20} />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 font-display">Export Contacts</h2>
              <p className="text-xs text-slate-500">
                {effectiveCount} {effectiveCount === 1 ? "contact" : "contacts"} ready for export
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Destination Mode Selector (File vs Email Provider) */}
        <div className="px-5 pt-4 pb-2">
          <div className="flex rounded-xl border border-slate-200 bg-slate-100 p-1 gap-1">
            <button
              type="button"
              onClick={() => setDestinationMode("file")}
              className={cn(
                "flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer",
                destinationMode === "file"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              )}
            >
              <FileSpreadsheet size={14} className="text-blue-600" />
              <span>Spreadsheet / CSV</span>
            </button>
            <button
              type="button"
              onClick={() => setDestinationMode("provider")}
              className={cn(
                "flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer",
                destinationMode === "provider"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              )}
            >
              <Mail size={14} className="text-indigo-600" />
              <span>Connected Email Provider</span>
            </button>
          </div>
        </div>

        {/* Tab 1: File Download (CSV & Excel) */}
        {destinationMode === "file" && (
          <>
            {/* Format toggle: CSV vs Excel */}
            <div className="px-5 py-2 flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                File Format
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setFileFormat("csv")}
                  className={cn(
                    "px-2.5 py-1 rounded-lg text-xs font-semibold border cursor-pointer transition-all",
                    fileFormat === "csv"
                      ? "bg-blue-50 border-blue-200 text-blue-700"
                      : "bg-white border-slate-200 text-slate-600"
                  )}
                >
                  CSV (.csv)
                </button>
                <button
                  type="button"
                  onClick={() => setFileFormat("excel")}
                  className={cn(
                    "px-2.5 py-1 rounded-lg text-xs font-semibold border cursor-pointer transition-all",
                    fileFormat === "excel"
                      ? "bg-blue-50 border-blue-200 text-blue-700"
                      : "bg-white border-slate-200 text-slate-600"
                  )}
                >
                  Excel (.xls)
                </button>
              </div>
            </div>

            {/* Quick Presets */}
            <div className="px-5 py-1">
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => applyPreset("email")}
                  className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:border-blue-400 hover:bg-blue-50/50 transition-all cursor-pointer"
                >
                  <Mail size={13} className="text-emerald-600" />
                  <span>Email List</span>
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset("phone")}
                  className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:border-blue-400 hover:bg-blue-50/50 transition-all cursor-pointer"
                >
                  <Phone size={13} className="text-sky-600" />
                  <span>SMS List</span>
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset("all")}
                  className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:border-blue-400 hover:bg-blue-50/50 transition-all cursor-pointer"
                >
                  <Database size={13} className="text-indigo-600" />
                  <span>Full Backup</span>
                </button>
              </div>
            </div>

            {/* Column Checkboxes */}
            <div className="px-5 py-3">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Columns ({selectedColumnIds.length})
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setSelectedColumnIds(
                      selectedColumnIds.length === AVAILABLE_COLUMNS.length
                        ? []
                        : AVAILABLE_COLUMNS.map((c) => c.id)
                    )
                  }
                  className="text-[11px] font-semibold text-blue-600 hover:underline cursor-pointer"
                >
                  {selectedColumnIds.length === AVAILABLE_COLUMNS.length ? "Deselect All" : "Select All"}
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto custom-scrollbar p-1">
                {AVAILABLE_COLUMNS.map((col) => {
                  const checked = selectedColumnIds.includes(col.id);
                  return (
                    <label
                      key={col.id}
                      onClick={() => toggleColumn(col.id)}
                      className={cn(
                        "flex items-center gap-2 p-2 rounded-xl border text-xs cursor-pointer transition-all",
                        checked
                          ? "bg-blue-50/80 border-blue-200 text-blue-900 font-semibold"
                          : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                      )}
                    >
                      <div
                        className={cn(
                          "w-4 h-4 rounded-md border flex items-center justify-center transition-colors",
                          checked
                            ? "bg-blue-600 border-blue-600 text-white"
                            : "border-slate-300 bg-white"
                        )}
                      >
                        {checked && <Check size={11} strokeWidth={3} />}
                      </div>
                      <span className="truncate">{col.label}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Footer */}
            <div className="p-5 border-t border-slate-100 flex items-center justify-between bg-slate-50/60">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDownloadFile}
                disabled={selectedColumnIds.length === 0 || effectiveCount === 0 || isExporting}
                className={cn(
                  "inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-white shadow-md transition-all active:scale-95 cursor-pointer",
                  selectedColumnIds.length === 0 || effectiveCount === 0 || isExporting
                    ? "bg-slate-300 cursor-not-allowed shadow-none"
                    : "bg-blue-600 hover:bg-blue-700 shadow-blue-500/25"
                )}
              >
                {isExporting ? (
                  <>
                    <Loader2 size={14} className="animate-spin" />
                    <span>Exporting {effectiveCount} leads...</span>
                  </>
                ) : (
                  <>
                    <Download size={14} />
                    <span>Download {fileFormat.toUpperCase()} ({effectiveCount})</span>
                  </>
                )}
              </button>
            </div>
          </>
        )}

        {/* Tab 2: Connected Provider Export */}
        {destinationMode === "provider" && (
          <div className="p-5 space-y-4">
            {connectors.length === 0 ? (
              <div className="p-6 text-center space-y-3 bg-slate-50 rounded-2xl border border-slate-200">
                <Mail className="w-8 h-8 text-slate-400 mx-auto" />
                <div>
                  <h4 className="text-xs font-bold text-slate-800">No Email Connectors Configured</h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Connect Klaviyo, Mailchimp, Kit, Flodesk, or ActiveCampaign under Settings to export leads directly.
                  </p>
                </div>
              </div>
            ) : (
              <>
                {/* Select Provider */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 block">
                    Target Email Provider
                  </label>
                  <select
                    value={selectedConnectorId}
                    onChange={(e) => setSelectedConnectorId(e.target.value)}
                    className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 font-semibold text-slate-800"
                  >
                    {connectors.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name || c.providerKey} ({c.providerKey.toUpperCase()}) {c.isDefault ? "[Default]" : ""}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Target Remote List */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-slate-700 block">
                      Destination Audience List / Tag
                    </label>
                    {isLoadingLists && <Loader2 className="w-3 h-3 animate-spin text-slate-400" />}
                  </div>
                  {remoteLists.length > 0 ? (
                    <select
                      value={selectedRemoteListId}
                      onChange={(e) => setSelectedRemoteListId(e.target.value)}
                      className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800"
                    >
                      <option value="">Select target list...</option>
                      {remoteLists.map((l) => (
                        <option key={l.id} value={l.id}>
                          {l.name} {l.memberCount !== undefined ? `(${l.memberCount})` : ""}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type="text"
                      value={selectedRemoteListId}
                      onChange={(e) => setSelectedRemoteListId(e.target.value)}
                      placeholder="e.g. Master Newsletter or List ID"
                      className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800"
                    />
                  )}
                </div>

                {/* Result Card */}
                {bulkResult && (
                  <div
                    className={cn(
                      "p-3 rounded-xl text-xs space-y-1",
                      bulkResult.failed === 0
                        ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                        : "bg-amber-50 text-amber-800 border border-amber-200"
                    )}
                  >
                    <div className="flex items-center gap-2 font-bold">
                      {bulkResult.failed === 0 ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <AlertTriangle className="w-4 h-4 text-amber-600" />
                      )}
                      <span>
                        Transferred {bulkResult.succeeded} of {bulkResult.total} contacts
                      </span>
                    </div>
                    {bulkResult.errors && bulkResult.errors.length > 0 && (
                      <p className="text-[11px] text-amber-700 mt-1 line-clamp-2">
                        {bulkResult.errors.join(", ")}
                      </p>
                    )}
                  </div>
                )}

                {/* Footer */}
                <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleBulkExportToProvider}
                    disabled={!selectedConnectorId || isExporting}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-500/25 transition-all active:scale-95 cursor-pointer disabled:opacity-50"
                  >
                    {isExporting ? (
                      <>
                        <Loader2 size={14} className="animate-spin" />
                        <span>Pushing to {selectedConnector?.providerKey || "provider"}...</span>
                      </>
                    ) : (
                      <>
                        <Send size={14} />
                        <span>Export ({effectiveCount})</span>
                      </>
                    )}
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
