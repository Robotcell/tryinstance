"use client";

import { useState, useEffect } from "react";
import { useTranslations } from "next-intl";
import {
  Kanban,
  Tag,
  Sparkles,
  Plus,
  Trash2,
  Lock,
  ArrowUp,
  ArrowDown,
  Check,
  AlertCircle,
  Save,
  MessageSquare,
  Hash,
} from "lucide-react";

interface CannedShortcut {
  id: string;
  shortcut: string;
  title: string;
  message: string;
}

export default function PipelineSettings() {
  const t = useTranslations("settings.pipeline");
  const [customStatuses, setCustomStatuses] = useState<string[]>(["New", "Engaged", "Qualified"]);
  const [newStatusName, setNewStatusName] = useState("");
  const [customTags, setCustomTags] = useState<string[]>(["VIP", "Hot Lead", "High Budget", "Warm"]);
  const [newTagName, setNewTagName] = useState("");
  const [cannedShortcuts, setCannedShortcuts] = useState<CannedShortcut[]>([
    {
      id: "1",
      shortcut: "/hello",
      title: "Welcome Greeting",
      message: "Hi there! Thanks for reaching out. How can we help you scale your business today?",
    },
    {
      id: "2",
      shortcut: "/freebie",
      title: "Free Guide / Resource",
      message: "Here is the free resource we discussed! Check it out and let me know if you have questions: ",
    },
    {
      id: "3",
      shortcut: "/pricing",
      title: "Pricing Inquiry",
      message: "Our pricing plans are tailored to your follower volume and goals. Would you like a 10-minute demo call?",
    },
  ]);
  const [newShortcut, setNewShortcut] = useState({ shortcut: "", title: "", message: "" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Fetch pipeline config
  useEffect(() => {
    async function loadConfig() {
      setLoading(true);
      try {
        const res = await fetch("/api/crm/pipeline-config");
        if (res.ok) {
          const data = await res.json();
          const customStatusesList = data.customStatuses || data.config?.customStatuses;
          if (Array.isArray(customStatusesList) && customStatusesList.length > 0) {
            setCustomStatuses(customStatusesList);
          }
          const customTagsList = data.customTags || data.config?.customTags;
          if (Array.isArray(customTagsList)) {
            setCustomTags(customTagsList);
          }
          const shortcutsList = data.cannedShortcuts || data.config?.cannedShortcuts;
          if (Array.isArray(shortcutsList)) {
            setCannedShortcuts(shortcutsList);
          }
        }
      } catch (err) {
        console.error("Error loading pipeline config:", err);
      } finally {
        setLoading(false);
      }
    }
    loadConfig();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    setSuccessMessage(null);
    setErrorMessage(null);

    if (customStatuses.length < 1) {
      setErrorMessage(t("errorMinStatuses"));
      setSaving(false);
      return;
    }

    try {
      const res = await fetch("/api/crm/pipeline-config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customStatuses,
          customTags,
          cannedShortcuts,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || "Failed to update pipeline settings");
      }

      setSuccessMessage(t("saveSuccess"));
      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("pipeline-config-updated"));
      }
      setTimeout(() => setSuccessMessage(null), 4000);
    } catch (err: any) {
      setErrorMessage(err.message || "An error occurred while saving.");
    } finally {
      setSaving(false);
    }
  };

  const addStatus = () => {
    const trimmed = newStatusName.trim();
    if (!trimmed) return;
    if (customStatuses.includes(trimmed)) {
      setErrorMessage(t("errorStatusExists"));
      return;
    }
    if (customStatuses.length >= 8) {
      setErrorMessage(t("errorMaxStatuses"));
      return;
    }
    setCustomStatuses([...customStatuses, trimmed]);
    setNewStatusName("");
    setErrorMessage(null);
  };

  const removeStatus = (idx: number) => {
    if (customStatuses.length <= 1) {
      setErrorMessage(t("errorMinStatuses"));
      return;
    }
    setCustomStatuses(customStatuses.filter((_, i) => i !== idx));
    setErrorMessage(null);
  };

  const moveStatus = (idx: number, direction: "up" | "down") => {
    const targetIdx = direction === "up" ? idx - 1 : idx + 1;
    if (targetIdx < 0 || targetIdx >= customStatuses.length) return;
    const reordered = [...customStatuses];
    const [moved] = reordered.splice(idx, 1);
    reordered.splice(targetIdx, 0, moved);
    setCustomStatuses(reordered);
  };

  const addTag = () => {
    const trimmed = newTagName.trim();
    if (!trimmed) return;
    if (customTags.includes(trimmed)) return;
    setCustomTags([...customTags, trimmed]);
    setNewTagName("");
  };

  const removeTag = (tagToRemove: string) => {
    setCustomTags(customTags.filter((t) => t !== tagToRemove));
  };

  const addShortcut = () => {
    let sc = newShortcut.shortcut.trim();
    if (!sc.startsWith("/")) sc = `/${sc}`;
    if (!sc || sc.length < 2 || !newShortcut.message.trim()) {
      setErrorMessage(t("errorShortcutValidation"));
      return;
    }
    const item: CannedShortcut = {
      id: Date.now().toString(),
      shortcut: sc.toLowerCase(),
      title: newShortcut.title.trim() || sc,
      message: newShortcut.message.trim(),
    };
    setCannedShortcuts([...cannedShortcuts, item]);
    setNewShortcut({ shortcut: "", title: "", message: "" });
    setErrorMessage(null);
  };

  const removeShortcut = (id: string) => {
    setCannedShortcuts(cannedShortcuts.filter((s) => s.id !== id));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12">
        <div className="w-8 h-8 rounded-full border-2 border-blue-600 border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Notifications */}
      {successMessage && (
        <div className="flex items-center gap-2 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-semibold">
          <Check className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}
      {errorMessage && (
        <div className="flex items-center gap-2 p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs font-semibold">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* SECTION 1: Pipeline Statuses */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600">
                <Kanban className="w-4 h-4" />
              </div>
              <h2 className="text-base font-bold text-slate-900 tracking-tight">
                {t("title")}
              </h2>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              {t("subtitle")}
            </p>
          </div>
          <span className="text-xs font-extrabold px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200 font-mono">
            {t("customStagesCount", { count: customStatuses.length })}
          </span>
        </div>

        {/* Statuses List */}
        <div className="space-y-2">
          {customStatuses.map((status, idx) => (
            <div
              key={status}
              className="flex items-center justify-between p-3 bg-white border border-slate-200 rounded-xl shadow-2xs hover:border-slate-300 transition-all"
            >
              <div className="flex items-center gap-3">
                <span className="w-6 h-6 rounded-lg bg-blue-50 text-blue-700 text-xs font-bold flex items-center justify-center font-mono">
                  {idx + 1}
                </span>
                <span className="text-sm font-semibold text-slate-900">
                  {status}
                </span>
                <span className="text-[10px] text-slate-400 uppercase font-semibold">
                  {t("customStage")}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => moveStatus(idx, "up")}
                  disabled={idx === 0}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-700 disabled:opacity-30 cursor-pointer"
                  title={t("moveUp")}
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => moveStatus(idx, "down")}
                  disabled={idx === customStatuses.length - 1}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-700 disabled:opacity-30 cursor-pointer"
                  title={t("moveDown")}
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => removeStatus(idx)}
                  disabled={customStatuses.length <= 1}
                  className="p-1 rounded-lg text-slate-400 hover:text-rose-600 disabled:opacity-30 cursor-pointer transition-colors"
                  title={t("removeStatus")}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}

          {/* Locked 5th Stage: Follow-up Due */}
          <div className="flex items-center justify-between p-3 bg-rose-50/50 border border-rose-200/80 rounded-xl">
            <div className="flex items-center gap-3">
              <span className="w-6 h-6 rounded-lg bg-rose-100 text-rose-700 text-xs font-bold flex items-center justify-center font-mono">
                {customStatuses.length + 1}
              </span>
              <span className="text-sm font-bold text-rose-900">
                {t("followUpDue")}
              </span>
              <span className="text-[10px] text-rose-700 bg-rose-100/70 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider flex items-center gap-1">
                <Lock className="w-3 h-3" /> {t("systemDefault")}
              </span>
            </div>
            <p className="text-[11px] text-rose-800/70 italic hidden sm:block">
              {t("followUpDueDesc")}
            </p>
          </div>
        </div>

        {/* Add Status Input */}
        {customStatuses.length < 4 ? (
          <div className="flex items-center gap-2 pt-1">
            <input
              type="text"
              placeholder={t("addStagePlaceholder")}
              value={newStatusName}
              onChange={(e) => setNewStatusName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addStatus())}
              className="flex-1 px-3 py-2 text-xs sm:text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
            />
            <button
              type="button"
              onClick={addStatus}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-xs transition-all cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> {t("addStage")}
            </button>
          </div>
        ) : (
          <p className="text-xs text-slate-400 italic">
            {t("maxStagesReached")}
          </p>
        )}
      </div>

      <hr className="border-slate-200/60" />

      {/* SECTION 2: Custom Lead Tags */}
      <div className="space-y-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
              <Tag className="w-4 h-4" />
            </div>
            <h2 className="text-base font-bold text-slate-900 tracking-tight">
              {t("tagsTitle")}
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            {t("tagsSubtitle")}
          </p>
        </div>

        {/* Tag Pills */}
        <div className="flex flex-wrap gap-2">
          {customTags.map((tag) => (
            <span
              key={tag}
              className="group inline-flex items-center gap-1.5 px-3 py-1 bg-blue-50 border border-blue-200 text-blue-800 rounded-full text-xs font-semibold shadow-2xs"
            >
              <Hash className="w-3 h-3 text-blue-500" />
              <span>{tag}</span>
              <button
                type="button"
                onClick={() => removeTag(tag)}
                className="text-blue-400 hover:text-blue-700 transition-colors cursor-pointer"
                title={`Remove ${tag}`}
              >
                ×
              </button>
            </span>
          ))}
        </div>

        {/* Add Tag */}
        <div className="flex items-center gap-2 max-w-md">
          <input
            type="text"
            placeholder={t("newTagPlaceholder")}
            value={newTagName}
            onChange={(e) => setNewTagName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addTag())}
            className="flex-1 px-3 py-2 text-xs sm:text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
          />
          <button
            type="button"
            onClick={addTag}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-800 text-white rounded-xl text-xs font-semibold shadow-xs transition-all cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> {t("addTag")}
          </button>
        </div>
      </div>

      <hr className="border-slate-200/60" />

      {/* SECTION 3: Canned Message Shortcuts */}
      <div className="space-y-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-purple-50 border border-purple-100 flex items-center justify-center text-purple-600">
              <MessageSquare className="w-4 h-4" />
            </div>
            <h2 className="text-base font-bold text-slate-900 tracking-tight">
              {t("shortcutsTitle")}
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            {t("shortcutsSubtitle")}
          </p>
        </div>

        {/* Shortcuts List */}
        <div className="space-y-3">
          {cannedShortcuts.map((sc) => (
            <div
              key={sc.id}
              className="p-3.5 bg-white border border-slate-200 rounded-xl shadow-2xs hover:border-slate-300 transition-all flex items-start justify-between gap-4"
            >
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-extrabold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md border border-blue-200">
                    {sc.shortcut}
                  </span>
                  <span className="text-xs font-bold text-slate-800">
                    {sc.title}
                  </span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed italic bg-slate-50/70 p-2 rounded-lg border border-slate-100">
                  "{sc.message}"
                </p>
              </div>

              <button
                type="button"
                onClick={() => removeShortcut(sc.id)}
                className="text-slate-400 hover:text-rose-600 p-1 rounded-lg transition-colors cursor-pointer shrink-0"
                title={t("deleteShortcut")}
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>

        {/* Add Shortcut Form */}
        <div className="p-4 bg-slate-50/80 border border-slate-200 rounded-xl space-y-3">
          <p className="text-xs font-bold text-slate-700 uppercase tracking-wider">
            {t("createNewShortcut")}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              placeholder={t("shortcutTriggerPlaceholder")}
              value={newShortcut.shortcut}
              onChange={(e) => setNewShortcut({ ...newShortcut, shortcut: e.target.value })}
              className="px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-mono"
            />
            <input
              type="text"
              placeholder={t("shortcutTitlePlaceholder")}
              value={newShortcut.title}
              onChange={(e) => setNewShortcut({ ...newShortcut, title: e.target.value })}
              className="px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
            />
          </div>
          <textarea
            placeholder={t("shortcutMessagePlaceholder")}
            value={newShortcut.message}
            onChange={(e) => setNewShortcut({ ...newShortcut, message: e.target.value })}
            rows={2}
            className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 resize-none"
          />
          <button
            type="button"
            onClick={addShortcut}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold shadow-xs transition-all cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> {t("addShortcut")}
          </button>
        </div>
      </div>

      {/* Save Button Bar */}
      <div className="pt-4 border-t border-slate-200/70 flex justify-end">
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="inline-flex items-center gap-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs sm:text-sm font-bold shadow-md shadow-blue-500/20 transition-all cursor-pointer disabled:opacity-50"
        >
          <Save className={`w-4 h-4 ${saving ? "animate-spin" : ""}`} />
          <span>{saving ? t("saving") : t("save")}</span>
        </button>
      </div>
    </div>
  );
}
