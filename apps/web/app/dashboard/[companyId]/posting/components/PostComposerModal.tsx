"use client";

import { useState, useEffect } from "react";
import {
  X,
  Calendar,
  Clock,
  Sparkles,
  Layers,
  Image as ImageIcon,
  Film,
  UploadCloud,
  Plus,
  Trash2,
  AlertCircle,
  Loader2,
  Link2,
  Check,
  FileVideo,
} from "lucide-react";
import LiveInstagramPreview from "./LiveInstagramPreview";

interface PostComposerModalProps {
  isOpen: boolean;
  onClose: () => void;
  accountId: string;
  accountUsername: string;
  accountAvatar?: string | null;
  initialDate?: Date | null;
  onPostCreated: () => void;
}

const POPULAR_HASHTAGS = ["#growth", "#instagramgrowth", "#reels", "#viral", "#creators", "#business", "#marketing"];

export default function PostComposerModal({
  isOpen,
  onClose,
  accountId,
  accountUsername,
  accountAvatar,
  initialDate,
  onPostCreated,
}: PostComposerModalProps) {
  const [mediaType, setMediaType] = useState<"IMAGE" | "REEL" | "CAROUSEL" | "STORY">("IMAGE");
  const [mediaUrls, setMediaUrls] = useState<string[]>([""]);
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [sourceMode, setSourceMode] = useState<"upload" | "url">("upload");
  const [uploading, setUploading] = useState(false);
  const [coverUrl, setCoverUrl] = useState<string>("");
  const [coverSourceMode, setCoverSourceMode] = useState<"upload" | "url">("upload");
  const [uploadingCover, setUploadingCover] = useState(false);
  const [caption, setCaption] = useState("");
  const [isImmediate, setIsImmediate] = useState(false);
  const [scheduledDateTime, setScheduledDateTime] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [savingDraft, setSavingDraft] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isStory = mediaType === "STORY";

  // Set default schedule date to initialDate or 1 hour from now
  useEffect(() => {
    if (isOpen) {
      const target = initialDate ? new Date(initialDate) : new Date(Date.now() + 3600000);
      if (initialDate && (initialDate.getHours() === 0 && initialDate.getMinutes() === 0)) {
        // If whole day passed, set to 15:00 (3 PM)
        target.setHours(15, 0, 0, 0);
      }
      // Format as YYYY-MM-DDTHH:mm
      const pad = (n: number) => String(n).padStart(2, "0");
      const formatted = `${target.getFullYear()}-${pad(target.getMonth() + 1)}-${pad(target.getDate())}T${pad(target.getHours())}:${pad(target.getMinutes())}`;
      setScheduledDateTime(formatted);
      setError(null);
    }
  }, [isOpen, initialDate]);

  if (!isOpen) return null;

  const handleSelectMediaType = (type: "IMAGE" | "REEL" | "CAROUSEL" | "STORY") => {
    setMediaType(type);
    setError(null);
    setActiveSlideIndex(0);
    if (type === "CAROUSEL") {
      setMediaUrls((prev) => {
        const clean = prev.filter(Boolean);
        if (clean.length >= 2) return clean.slice(0, 10);
        if (clean.length === 1) return [clean[0], ""];
        return ["", ""];
      });
    } else {
      // Photo, Reel, Story strictly use 1 single slot
      setMediaUrls((prev) => [prev.find((u) => u && u.trim().length > 0) || ""]);
    }
  };

  const handleAddSlide = () => {
    if (mediaUrls.length < 10) {
      setMediaUrls((prev) => [...prev, ""]);
      setActiveSlideIndex(mediaUrls.length);
    }
  };

  const handleUpdateCurrentMediaUrl = (val: string) => {
    const updated = [...mediaUrls];
    updated[activeSlideIndex] = val;
    setMediaUrls(updated);
  };

  const handleClearCurrentMedia = () => {
    const updated = [...mediaUrls];
    updated[activeSlideIndex] = "";
    setMediaUrls(updated);
  };

  const handleRemoveSlide = (index: number) => {
    if (mediaUrls.length > 2) {
      const updated = mediaUrls.filter((_, i) => i !== index);
      setMediaUrls(updated);
      if (activeSlideIndex >= updated.length) {
        setActiveSlideIndex(updated.length - 1);
      }
    } else {
      const updated = [...mediaUrls];
      updated[index] = "";
      setMediaUrls(updated);
    }
  };

  const handleFileUpload = async (file: File) => {
    if (!file) return;

    if (file.size > 50 * 1024 * 1024) {
      setError("File size exceeds 50MB limit");
      return;
    }

    setUploading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "media");

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || errorData.message || "Failed to upload file");
      }

      const data = await res.json();
      if (data?.url) {
        handleUpdateCurrentMediaUrl(data.url);
      }
    } catch (err: any) {
      setError(err.message || "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleCoverUpload = async (file: File) => {
    if (!file) return;

    if (file.size > 15 * 1024 * 1024) {
      setError("Cover image exceeds 15MB limit");
      return;
    }

    setUploadingCover(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "covers");

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || errorData.message || "Failed to upload cover image");
      }

      const data = await res.json();
      if (data?.url) {
        setCoverUrl(data.url);
      }
    } catch (err: any) {
      setError(err.message || "Cover upload failed");
    } finally {
      setUploadingCover(false);
    }
  };

  const handleClearCover = () => {
    setCoverUrl("");
  };

  const handleAddHashtag = (tag: string) => {
    setCaption((prev) => (prev ? `${prev} ${tag}` : tag));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanUrls = mediaUrls.map((u) => u.trim()).filter(Boolean);
    if (cleanUrls.length === 0) {
      setError("Please upload a file or enter a URL.");
      return;
    }

    if (mediaType === "CAROUSEL" && cleanUrls.length < 2) {
      setError("Carousel posts require at least 2 media items.");
      return;
    }

    setSubmitting(true);
    try {
      const scheduledTime = isImmediate ? new Date().toISOString() : new Date(scheduledDateTime).toISOString();

      const res = await fetch("/api/instagram/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          accountId,
          mediaUrls: cleanUrls,
          coverUrl: mediaType === "REEL" && coverUrl.trim() ? coverUrl.trim() : undefined,
          mediaType,
          caption: caption.trim() || undefined,
          scheduledAt: scheduledTime,
        }),
      });

      const data = await res.json();
      if (!res.ok || data.error) {
        throw new Error(data.message || data.error || "Failed to schedule post");
      }

      onPostCreated();
      onClose();
    } catch (err: any) {
      setError(err.message || "Failed to save post");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveDraft = async () => {
    setError(null);

    const cleanUrls = mediaUrls.map((u) => u.trim()).filter(Boolean);
    if (cleanUrls.length === 0 && !caption.trim()) {
      setError("Please provide at least one media file or a caption to save as draft.");
      return;
    }

    setSavingDraft(true);
    try {
      const draftTime = scheduledDateTime ? new Date(scheduledDateTime).toISOString() : new Date().toISOString();

      const res = await fetch("/api/instagram/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          accountId,
          mediaUrls: cleanUrls,
          coverUrl: mediaType === "REEL" && coverUrl.trim() ? coverUrl.trim() : undefined,
          mediaType,
          caption: caption.trim() || undefined,
          scheduledAt: draftTime,
          status: "DRAFT",
          isDraft: true,
        }),
      });

      const data = await res.json();
      if (!res.ok || data.error) {
        throw new Error(data.message || data.error || "Failed to save draft");
      }

      onPostCreated();
      onClose();
    } catch (err: any) {
      setError(err.message || "Failed to save draft");
    } finally {
      setSavingDraft(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/40 backdrop-blur-md transition-opacity duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)]">
      <div className="relative w-full max-w-5xl max-h-[92vh] bg-white rounded-[28px] border border-slate-200/90 shadow-2xl shadow-slate-900/10 flex flex-col overflow-hidden animate-in zoom-in-[0.98] duration-250 ease-[cubic-bezier(0.2,0.8,0.2,1)]">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-gradient-to-r from-blue-50/50 via-indigo-50/30 to-white shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20 transition-transform duration-200 hover:scale-105">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 font-display">
                Schedule Instagram Content
              </h2>
              <p className="text-xs text-slate-500">
                Posting to <span className="font-semibold text-slate-800">@{accountUsername}</span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 active:scale-90 rounded-full transition-all duration-150 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body: 2-Column Split */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-12 gap-6 p-6">
          {/* Left Form: 7 cols */}
          <form onSubmit={handleSubmit} className="lg:col-span-7 space-y-5">
            {error && (
              <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-2xl flex items-center gap-2.5 text-xs text-rose-700 animate-in fade-in duration-200">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Post Format Selector */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                Post Type
              </label>
              <div className="grid grid-cols-4 gap-2.5">
                {[
                  { key: "IMAGE", label: "Photo", icon: ImageIcon },
                  { key: "REEL", label: "Reel", icon: Film },
                  { key: "CAROUSEL", label: "Carousel", icon: Layers },
                  { key: "STORY", label: "Story", icon: Sparkles },
                ].map((type) => {
                  const Icon = type.icon;
                  const active = mediaType === type.key;
                  return (
                    <button
                      key={type.key}
                      type="button"
                      onClick={() => handleSelectMediaType(type.key as any)}
                      className={`flex flex-col items-center justify-center py-3 px-2 rounded-2xl border text-xs font-semibold transition-all duration-200 ease-[cubic-bezier(0.2,0.8,0.2,1)] cursor-pointer active:scale-95 ${active
                        ? "bg-blue-600 text-white border-blue-600 shadow-sm shadow-blue-500/25 scale-[1.02]"
                        : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50 hover:border-slate-300 hover:-translate-y-0.5"
                        }`}
                    >
                      <Icon className="w-4 h-4 mb-1" />
                      <span>{type.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Media Source Section */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  {mediaType === "CAROUSEL"
                    ? "Carousel Media"
                    : mediaType === "REEL"
                      ? "Reel Video"
                      : mediaType === "STORY"
                        ? "Story Media"
                        : "Post Image"}
                </label>
              </div>

              {/* Carousel Slide Navigator (shown one slide at a time) */}
              {mediaType === "CAROUSEL" && (
                <div className="flex items-center gap-1.5 flex-wrap">
                  {mediaUrls.map((u, i) => (
                    <div key={i} className="flex items-center">
                      <button
                        type="button"
                        onClick={() => setActiveSlideIndex(i)}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${activeSlideIndex === i
                          ? "bg-blue-600 text-white shadow-2xs"
                          : u
                            ? "bg-blue-50 text-blue-700 hover:bg-blue-100"
                            : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                          }`}
                      >
                        <span>Slide {i + 1}</span>
                        {u && <Check className="w-3 h-3" />}
                      </button>
                      {mediaUrls.length > 2 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveSlide(i)}
                          className="p-1 text-slate-400 hover:text-rose-500 rounded-lg ml-0.5 cursor-pointer"
                          title="Remove slide"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  ))}
                  {mediaUrls.length < 10 && (
                    <button
                      type="button"
                      onClick={handleAddSlide}
                      className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-dashed border-slate-300 hover:border-blue-400 text-slate-500 hover:text-blue-600 text-xs font-semibold transition-all cursor-pointer"
                    >
                      <Plus className="w-3 h-3" /> Add Slide
                    </button>
                  )}
                </div>
              )}

              {/* Active Media Slot Editor */}
              {(() => {
                const currentUrl = mediaUrls[activeSlideIndex] || "";
                const isVideoType = mediaType === "REEL" || /\.(mp4|mov|webm)($|\?)/i.test(currentUrl);

                if (currentUrl) {
                  return (
                    <div className="flex items-center justify-between p-3.5 bg-white border border-slate-200/90 rounded-2xl shadow-2xs gap-3">
                      <div className="flex items-center gap-3 overflow-hidden">
                        <div className="w-12 h-12 rounded-xl bg-slate-950 overflow-hidden shrink-0 border border-slate-200 relative flex items-center justify-center">
                          {isVideoType ? (
                            <video src={currentUrl} className="w-full h-full object-cover" muted />
                          ) : (
                            <img
                              src={currentUrl}
                              alt={`Slide ${activeSlideIndex + 1}`}
                              className="w-full h-full object-cover"
                            />
                          )}
                          {isVideoType && (
                            <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                              <FileVideo className="w-4 h-4 text-white" />
                            </div>
                          )}
                        </div>
                        <div className="overflow-hidden">
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-bold text-slate-800 truncate">
                              {currentUrl.split("/").pop()?.split("?")[0] || "Media File"}
                            </span>
                            <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded-full border border-emerald-200/60">
                              <Check className="w-2.5 h-2.5" /> Ready
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-400 font-mono truncate max-w-[280px]">
                            {currentUrl}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={handleClearCurrentMedia}
                        className="px-3 py-1.5 text-xs text-rose-600 hover:text-rose-700 hover:bg-rose-50 border border-rose-200/70 rounded-xl flex items-center gap-1.5 font-semibold transition-all duration-150 cursor-pointer active:scale-95 shrink-0"
                        title="Delete media"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    </div>
                  );
                }

                return (
                  <div className="p-3.5 bg-slate-50/70 border border-slate-200/80 rounded-2xl space-y-3 shadow-2xs">
                    {/* Toggle between Upload and URL */}
                    <div className="flex items-center gap-1 p-1 bg-slate-200/60 rounded-xl w-fit">
                      <button
                        type="button"
                        onClick={() => setSourceMode("upload")}
                        className={`flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded-lg transition-all cursor-pointer ${sourceMode === "upload"
                          ? "bg-white text-blue-600 shadow-2xs"
                          : "text-slate-600 hover:text-slate-900"
                          }`}
                      >
                        <UploadCloud className="w-3.5 h-3.5" />
                        Upload
                      </button>
                      <button
                        type="button"
                        onClick={() => setSourceMode("url")}
                        className={`flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded-lg transition-all cursor-pointer ${sourceMode === "url"
                          ? "bg-white text-blue-600 shadow-2xs"
                          : "text-slate-600 hover:text-slate-900"
                          }`}
                      >
                        <Link2 className="w-3.5 h-3.5" />
                        URL
                      </button>
                    </div>

                    {sourceMode === "upload" ? (
                      <div
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={(e) => {
                          e.preventDefault();
                          if (e.dataTransfer.files?.[0]) {
                            handleFileUpload(e.dataTransfer.files[0]);
                          }
                        }}
                        className={`relative border-2 border-dashed rounded-2xl p-6 flex flex-col items-center justify-center text-center transition-all duration-200 ${uploading
                          ? "border-blue-400 bg-blue-50/40"
                          : "border-slate-200 hover:border-blue-400 bg-white hover:bg-blue-50/20"
                          }`}
                      >
                        <input
                          key="file-upload-input"
                          type="file"
                          accept={
                            mediaType === "REEL"
                              ? "video/mp4,video/quicktime,video/webm"
                              : "image/jpeg,image/png,image/webp,image/gif"
                          }
                          onChange={(e) => {
                            if (e.target.files?.[0]) {
                              handleFileUpload(e.target.files[0]);
                            }
                          }}
                          disabled={uploading}
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
                        />

                        {uploading ? (
                          <div className="flex flex-col items-center py-2 gap-2 text-blue-600">
                            <Loader2 className="w-6 h-6 animate-spin" />
                            <span className="text-xs font-semibold">Uploading...</span>
                          </div>
                        ) : (
                          <div className="flex flex-col items-center gap-2 py-1 pointer-events-none">
                            <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center shadow-2xs">
                              <UploadCloud className="w-5 h-5" />
                            </div>
                            <div className="text-xs font-bold text-slate-700">
                              {mediaType === "REEL"
                                ? "Choose video to upload"
                                : mediaType === "CAROUSEL"
                                  ? `Upload image for Slide ${activeSlideIndex + 1}`
                                  : "Choose photo to upload"}
                            </div>
                            <p className="text-[11px] text-slate-400">
                              {mediaType === "REEL"
                                ? "Drag & drop or click (MP4, MOV up to 50MB)"
                                : "Drag & drop or click (JPG, PNG, WEBP up to 20MB)"}
                            </p>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="space-y-1.5">
                        <input
                          key="url-media-input"
                          type="url"
                          placeholder={
                            mediaType === "REEL"
                              ? "https://example.com/video.mp4"
                              : "https://example.com/photo.jpg"
                          }
                          value={currentUrl || ""}
                          onChange={(e) => handleUpdateCurrentMediaUrl(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 placeholder:text-slate-400 text-xs focus:outline-none focus:ring-4 focus:ring-blue-500/15 focus:border-blue-500 transition-all duration-200"
                        />
                      </div>
                    )}
                  </div>
                );
              })()}

              {/* Optional Custom Cover for Reel */}
              {mediaType === "REEL" && (
                <div className="pt-2">
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
                      <span>Custom Reel Cover (Thumbnail)</span>
                      <span className="text-[10px] font-normal normal-case text-slate-400">Optional</span>
                    </label>
                  </div>

                  {coverUrl ? (
                    <div className="flex items-center justify-between p-3 bg-white border border-slate-200/90 rounded-2xl shadow-2xs gap-3">
                      <div className="flex items-center gap-3 overflow-hidden">
                        <div className="w-12 h-12 rounded-xl bg-slate-950 overflow-hidden shrink-0 border border-slate-200 relative flex items-center justify-center">
                          <img
                            src={coverUrl}
                            alt="Reel Cover"
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="overflow-hidden">
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-bold text-slate-800 truncate">
                              {coverUrl.split("/").pop()?.split("?")[0] || "Cover Image"}
                            </span>
                            <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded-full border border-emerald-200/60">
                              <Check className="w-2.5 h-2.5" /> Cover Ready
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-400 font-mono truncate max-w-[280px]">
                            {coverUrl}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={handleClearCover}
                        className="px-3 py-1.5 text-xs text-rose-600 hover:text-rose-700 hover:bg-rose-50 border border-rose-200/70 rounded-xl flex items-center gap-1.5 font-semibold transition-all duration-150 cursor-pointer active:scale-95 shrink-0"
                        title="Remove custom cover"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove</span>
                      </button>
                    </div>
                  ) : (
                    <div className="p-3 bg-slate-50/70 border border-slate-200/80 rounded-2xl space-y-2.5 shadow-2xs">
                      <div className="flex items-center gap-1 p-1 bg-slate-200/60 rounded-xl w-fit">
                        <button
                          type="button"
                          onClick={() => setCoverSourceMode("upload")}
                          className={`flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                            coverSourceMode === "upload"
                              ? "bg-white text-blue-600 shadow-2xs"
                              : "text-slate-600 hover:text-slate-900"
                          }`}
                        >
                          <UploadCloud className="w-3.5 h-3.5" />
                          Upload
                        </button>
                        <button
                          type="button"
                          onClick={() => setCoverSourceMode("url")}
                          className={`flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                            coverSourceMode === "url"
                              ? "bg-white text-blue-600 shadow-2xs"
                              : "text-slate-600 hover:text-slate-900"
                          }`}
                        >
                          <Link2 className="w-3.5 h-3.5" />
                          URL
                        </button>
                      </div>

                      {coverSourceMode === "upload" ? (
                        <div
                          onDragOver={(e) => e.preventDefault()}
                          onDrop={(e) => {
                            e.preventDefault();
                            if (e.dataTransfer.files?.[0]) {
                              handleCoverUpload(e.dataTransfer.files[0]);
                            }
                          }}
                          className={`relative border-2 border-dashed rounded-xl p-4 flex flex-col items-center justify-center text-center transition-all duration-200 ${
                            uploadingCover
                              ? "border-blue-400 bg-blue-50/40"
                              : "border-slate-200 hover:border-blue-400 bg-white hover:bg-blue-50/20"
                          }`}
                        >
                          <input
                            key="cover-file-upload"
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={(e) => {
                              if (e.target.files?.[0]) {
                                handleCoverUpload(e.target.files[0]);
                              }
                            }}
                            disabled={uploadingCover}
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
                          />

                          {uploadingCover ? (
                            <div className="flex flex-col items-center py-1 gap-1 text-blue-600">
                              <Loader2 className="w-5 h-5 animate-spin" />
                              <span className="text-xs font-semibold">Uploading cover...</span>
                            </div>
                          ) : (
                            <div className="flex items-center gap-2.5 pointer-events-none">
                              <ImageIcon className="w-5 h-5 text-slate-400 shrink-0" />
                              <div className="text-left">
                                <p className="text-xs font-semibold text-slate-700">
                                  Select custom cover image
                                </p>
                                <p className="text-[10px] text-slate-400">
                                  JPG or PNG (recommended 9:16 vertical, up to 15MB)
                                </p>
                              </div>
                            </div>
                          )}
                        </div>
                      ) : (
                        <input
                          key="cover-url-input"
                          type="url"
                          placeholder="https://example.com/cover.jpg"
                          value={coverUrl}
                          onChange={(e) => setCoverUrl(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-slate-900 placeholder:text-slate-400 text-xs focus:outline-none focus:ring-4 focus:ring-blue-500/15 focus:border-blue-500 transition-all duration-200"
                        />
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Caption & Hashtags */}
            {mediaType !== "STORY" && (
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                    Caption
                  </label>
                  <span className={`text-[11px] font-mono ${caption.length > 2100 ? "text-rose-500 font-bold" : "text-slate-400"}`}>
                    {caption.length} / 2,200
                  </span>
                </div>
                <textarea
                  rows={4}
                  maxLength={2200}
                  placeholder="Write your engaging caption..."
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-white focus:bg-white text-slate-900 placeholder:text-slate-400 text-xs focus:outline-none focus:ring-4 focus:ring-blue-500/15 focus:border-blue-500 resize-none leading-relaxed transition-all duration-200 ease-[cubic-bezier(0.2,0.8,0.2,1)]"
                />

                {/* Popular Hashtags */}
                <div className="flex items-center gap-1.5 flex-wrap mt-2">
                  <span className="text-[10px] text-slate-400 font-medium">Quick tags:</span>
                  {POPULAR_HASHTAGS.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => handleAddHashtag(tag)}
                      className="px-2.5 py-1 rounded-full bg-blue-50 hover:bg-blue-100 border border-blue-100 text-[10px] text-blue-700 font-semibold transition-all duration-150 ease-[cubic-bezier(0.2,0.8,0.2,1)] active:scale-90 hover:scale-105 cursor-pointer"
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Publishing Time Control */}
            <div className="space-y-3 pt-1 border-t border-slate-100">
              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-700">
                  <input
                    type="radio"
                    name="timing"
                    checked={!isImmediate}
                    onChange={() => setIsImmediate(false)}
                    className="accent-blue-600"
                  />
                  Schedule for Later
                </label>
                <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-700">
                  <input
                    type="radio"
                    name="timing"
                    checked={isImmediate}
                    onChange={() => setIsImmediate(true)}
                    className="accent-blue-600"
                  />
                  Publish Immediately
                </label>
              </div>

              {!isImmediate && (
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-slate-400" />
                  <input
                    type="datetime-local"
                    value={scheduledDateTime}
                    onChange={(e) => setScheduledDateTime(e.target.value)}
                    className="px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-white focus:bg-white text-slate-900 text-xs font-mono font-medium focus:outline-none focus:ring-4 focus:ring-blue-500/15 focus:border-blue-500 transition-all duration-200 ease-[cubic-bezier(0.2,0.8,0.2,1)]"
                    required={!isImmediate}
                  />
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="flex items-center justify-between gap-3 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={handleSaveDraft}
                disabled={submitting || savingDraft}
                className="px-4 py-2.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 hover:text-slate-900 rounded-xl transition-all cursor-pointer active:scale-95 border border-slate-200 flex items-center gap-1.5 disabled:opacity-50"
              >
                {savingDraft && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Save as Draft</span>
              </button>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-all cursor-pointer active:scale-95"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting || savingDraft}
                  className="px-6 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs font-bold rounded-xl shadow-md shadow-blue-500/25 hover:shadow-lg hover:shadow-blue-500/35 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.97] transition-all duration-200 ease-[cubic-bezier(0.2,0.8,0.2,1)] flex items-center gap-2 disabled:opacity-50 cursor-pointer"
                >
                  {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  {isImmediate ? "Publish Now" : "Confirm Schedule"}
                </button>
              </div>
            </div>
          </form>

          {/* Right Live Device Preview: 5 cols */}
          <div className="hidden lg:block lg:col-span-5 h-[580px]">
            <LiveInstagramPreview
              mediaType={mediaType}
              mediaUrls={mediaUrls.filter(Boolean)}
              coverUrl={mediaType === "REEL" && coverUrl ? coverUrl : undefined}
              caption={caption}
              accountUsername={accountUsername}
              accountAvatar={accountAvatar}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

