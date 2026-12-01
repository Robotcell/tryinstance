"use client";

import React from "react";
import {
  Calendar,
  ChevronDown,
  ChevronRight,
  DollarSign,
  FileText,
  ImageIcon,
  Loader2,
  Music,
  Plus,
  Trash2,
  UploadCloud,
} from "lucide-react";
import {
  AiAgentBookingLink,
  AiAgentPaymentLink,
  AiAgentCustomAsset,
} from "@/lib/automation/ai-agent-types";

export interface MasterMediaAssets {
  video?: { url: string; description: string };
  videos?: Array<{ id: string; title: string; url: string; description: string }>;
  images?: Array<{ id?: string; title?: string; url: string; description: string; name?: string }>;
  voiceNotes?: Array<{ id?: string; title?: string; url: string; description: string; name?: string }>;
  testimonials?: Array<{ id?: string; title?: string; author?: string; url: string; description: string; type?: string }>;
  bookingCalendars?: AiAgentBookingLink[];
  checkoutLinks?: AiAgentPaymentLink[];
  customAssets?: AiAgentCustomAsset[];
}

interface MasterAssetLibraryTabProps {
  mediaAssets: MasterMediaAssets;
  setMediaAssets: React.Dispatch<React.SetStateAction<MasterMediaAssets>>;
  expandedSections: Record<string, boolean>;
  toggleAccordion: (section: string) => void;
  handleFileUpload: (file: File, folder: string, onUploaded: (url: string) => void) => Promise<void>;
  isUploading: string | null;
}

export function MasterAssetLibraryTab({
  mediaAssets,
  setMediaAssets,
  expandedSections,
  toggleAccordion,
  handleFileUpload,
  isUploading,
}: MasterAssetLibraryTabProps) {
  return (
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 space-y-4 shadow-xs">
          <div>
            <h3 className="text-sm font-bold text-slate-900 tracking-tight">
              Global Master Asset Repository
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Verified media links and resources the AI can recommend when leads request them. Upload files to Cloudflare R2 or paste external links directly.
            </p>
          </div>

          <div className="space-y-3">
            {/* 1. Video Walkthroughs */}
            <div className="border border-slate-200/70 rounded-xl overflow-hidden">
              <button
                type="button"
                onClick={() => toggleAccordion("video")}
                className="w-full px-4 py-3 bg-slate-50/60 hover:bg-slate-50 flex items-center justify-between text-left text-xs font-bold text-slate-800 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-indigo-600" />
                  <span>Video Walkthroughs ({mediaAssets.videos?.length || 0} videos)</span>
                </div>
                {expandedSections.video ? <ChevronDown className="w-4 h-4 text-slate-400" /> : <ChevronRight className="w-4 h-4 text-slate-400" />}
              </button>
              {expandedSections.video && (
                <div className="p-4 bg-white space-y-3 border-t border-slate-100">
                  {(mediaAssets.videos || []).map((v, idx) => (
                    <div key={v.id || idx} className="p-3 rounded-xl border border-slate-200/80 bg-slate-50/50 space-y-2 text-xs relative">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-700">Video #{idx + 1}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setMediaAssets((prev) => ({
                              ...prev,
                              videos: (prev.videos || []).filter((_, i) => i !== idx),
                            }))
                          }
                          className="text-slate-400 hover:text-red-600 cursor-pointer p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <div>
                          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Title</label>
                          <input
                            type="text"
                            value={v.title || ""}
                            onChange={(e) => {
                              const val = e.target.value;
                              setMediaAssets((prev) => {
                                const next = [...(prev.videos || [])];
                                next[idx] = { ...next[idx], title: val };
                                return { ...prev, videos: next };
                              });
                            }}
                            placeholder="e.g. 5-Minute Platform Tour"
                            className="w-full p-2 rounded-lg border border-slate-200 bg-white"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Video URL (Loom / YouTube / MP4)</label>
                          <input
                            type="url"
                            value={v.url || ""}
                            onChange={(e) => {
                              const val = e.target.value;
                              setMediaAssets((prev) => {
                                const next = [...(prev.videos || [])];
                                next[idx] = { ...next[idx], url: val };
                                return { ...prev, videos: next };
                              });
                            }}
                            placeholder="https://loom.com/share/..."
                            className="w-full p-2 rounded-lg border border-slate-200 bg-white"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Usage Description (When AI should share this)</label>
                        <input
                          type="text"
                          value={v.description || ""}
                          onChange={(e) => {
                            const val = e.target.value;
                            setMediaAssets((prev) => {
                              const next = [...(prev.videos || [])];
                              next[idx] = { ...next[idx], description: val };
                              return { ...prev, videos: next };
                            });
                          }}
                          placeholder="e.g. Share when prospect asks how the platform operates under the hood"
                          className="w-full p-2 rounded-lg border border-slate-200 bg-white"
                        />
                      </div>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() =>
                      setMediaAssets((prev) => ({
                        ...prev,
                        videos: [
                          ...(prev.videos || []),
                          { id: `vid-${Date.now()}`, title: "Product Demo", url: "", description: "Share when prospect asks how it works" },
                        ],
                      }))
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Another Video</span>
                  </button>
                </div>
              )}
            </div>

            {/* 2. Image Gallery */}
            <div className="border border-slate-200/70 rounded-xl overflow-hidden">
              <button
                type="button"
                onClick={() => toggleAccordion("images")}
                className="w-full px-4 py-3 bg-slate-50/60 hover:bg-slate-50 flex items-center justify-between text-left text-xs font-bold text-slate-800 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <ImageIcon className="w-4 h-4 text-emerald-600" />
                  <span>Image Gallery ({mediaAssets.images?.length || 0} images)</span>
                </div>
                {expandedSections.images ? <ChevronDown className="w-4 h-4 text-slate-400" /> : <ChevronRight className="w-4 h-4 text-slate-400" />}
              </button>
              {expandedSections.images && (
                <div className="p-4 bg-white space-y-3 border-t border-slate-100">
                  {(mediaAssets.images || []).map((img, idx) => (
                    <div key={img.id || idx} className="p-3 rounded-xl border border-slate-200/80 bg-slate-50/50 space-y-2 text-xs relative">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-700">Image #{idx + 1}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setMediaAssets((prev) => ({
                              ...prev,
                              images: (prev.images || []).filter((_, i) => i !== idx),
                            }))
                          }
                          className="text-slate-400 hover:text-red-600 cursor-pointer p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <div>
                          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Image Title / Label</label>
                          <input
                            type="text"
                            value={img.title || img.name || ""}
                            onChange={(e) => {
                              const val = e.target.value;
                              setMediaAssets((prev) => {
                                const next = [...(prev.images || [])];
                                next[idx] = { ...next[idx], title: val };
                                return { ...prev, images: next };
                              });
                            }}
                            placeholder="e.g. Client Revenue Dashboard"
                            className="w-full p-2 rounded-lg border border-slate-200 bg-white"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Image URL or Upload</label>
                          <div className="flex items-center gap-1.5">
                            <input
                              type="url"
                              value={img.url || ""}
                              onChange={(e) => {
                                const val = e.target.value;
                                setMediaAssets((prev) => {
                                  const next = [...(prev.images || [])];
                                  next[idx] = { ...next[idx], url: val };
                                  return { ...prev, images: next };
                                });
                              }}
                              placeholder="https://... or upload"
                              className="flex-1 p-2 rounded-lg border border-slate-200 bg-white"
                            />
                            <label className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 font-semibold border border-emerald-200 transition-colors cursor-pointer shrink-0">
                              {isUploading === `img-${idx}` ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <UploadCloud className="w-3.5 h-3.5" />
                              )}
                              <span>{isUploading === `img-${idx}` ? "Uploading..." : "Upload"}</span>
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                disabled={isUploading === `img-${idx}`}
                                onChange={(e) => {
                                  const f = e.target.files?.[0];
                                  if (f) {
                                    handleFileUpload(f, `img-${idx}`, (url) => {
                                      setMediaAssets((prev) => {
                                        const next = [...(prev.images || [])];
                                        next[idx] = { ...next[idx], url, title: next[idx]?.title || f.name };
                                        return { ...prev, images: next };
                                      });
                                    });
                                  }
                                }}
                              />
                            </label>
                          </div>
                        </div>
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Usage Description (What this image shows / when to send)</label>
                        <input
                          type="text"
                          value={img.description || ""}
                          onChange={(e) => {
                            const val = e.target.value;
                            setMediaAssets((prev) => {
                              const next = [...(prev.images || [])];
                              next[idx] = { ...next[idx], description: val };
                              return { ...prev, images: next };
                            });
                          }}
                          placeholder="e.g. Visual before/after transformation proof, share when prospect asks for visual evidence"
                          className="w-full p-2 rounded-lg border border-slate-200 bg-white"
                        />
                      </div>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() =>
                      setMediaAssets((prev) => ({
                        ...prev,
                        images: [
                          ...(prev.images || []),
                          { id: `img-${Date.now()}`, title: "", url: "", description: "" },
                        ],
                      }))
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Another Image</span>
                  </button>
                </div>
              )}
            </div>

            {/* 3. Voice Notes */}
            <div className="border border-slate-200/70 rounded-xl overflow-hidden">
              <button
                type="button"
                onClick={() => toggleAccordion("voiceNotes")}
                className="w-full px-4 py-3 bg-slate-50/60 hover:bg-slate-50 flex items-center justify-between text-left text-xs font-bold text-slate-800 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <Music className="w-4 h-4 text-violet-600" />
                  <span>Voice Notes ({mediaAssets.voiceNotes?.length || 0} notes)</span>
                </div>
                {expandedSections.voiceNotes ? <ChevronDown className="w-4 h-4 text-slate-400" /> : <ChevronRight className="w-4 h-4 text-slate-400" />}
              </button>
              {expandedSections.voiceNotes && (
                <div className="p-4 bg-white space-y-3 border-t border-slate-100">
                  {(mediaAssets.voiceNotes || []).map((vn, idx) => (
                    <div key={vn.id || idx} className="p-3 rounded-xl border border-slate-200/80 bg-slate-50/50 space-y-2 text-xs relative">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-700">Voice Note #{idx + 1}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setMediaAssets((prev) => ({
                              ...prev,
                              voiceNotes: (prev.voiceNotes || []).filter((_, i) => i !== idx),
                            }))
                          }
                          className="text-slate-400 hover:text-red-600 cursor-pointer p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <div>
                          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Voice Note Title</label>
                          <input
                            type="text"
                            value={vn.title || vn.name || ""}
                            onChange={(e) => {
                              const val = e.target.value;
                              setMediaAssets((prev) => {
                                const next = [...(prev.voiceNotes || [])];
                                next[idx] = { ...next[idx], title: val };
                                return { ...prev, voiceNotes: next };
                              });
                            }}
                            placeholder="e.g. Founder Welcome Memo"
                            className="w-full p-2 rounded-lg border border-slate-200 bg-white"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Audio URL or Upload</label>
                          <div className="flex items-center gap-1.5">
                            <input
                              type="url"
                              value={vn.url || ""}
                              onChange={(e) => {
                                const val = e.target.value;
                                setMediaAssets((prev) => {
                                  const next = [...(prev.voiceNotes || [])];
                                  next[idx] = { ...next[idx], url: val };
                                  return { ...prev, voiceNotes: next };
                                });
                              }}
                              placeholder="https://... or upload audio"
                              className="flex-1 p-2 rounded-lg border border-slate-200 bg-white"
                            />
                            <label className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg bg-violet-50 text-violet-700 hover:bg-violet-100 font-semibold border border-violet-200 transition-colors cursor-pointer shrink-0">
                              {isUploading === `voice-${idx}` ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <UploadCloud className="w-3.5 h-3.5" />
                              )}
                              <span>{isUploading === `voice-${idx}` ? "Uploading..." : "Upload"}</span>
                              <input
                                type="file"
                                accept="audio/*"
                                className="hidden"
                                disabled={isUploading === `voice-${idx}`}
                                onChange={(e) => {
                                  const f = e.target.files?.[0];
                                  if (f) {
                                    handleFileUpload(f, `voice-${idx}`, (url) => {
                                      setMediaAssets((prev) => {
                                        const next = [...(prev.voiceNotes || [])];
                                        next[idx] = { ...next[idx], url, title: next[idx]?.title || f.name };
                                        return { ...prev, voiceNotes: next };
                                      });
                                    });
                                  }
                                }}
                              />
                            </label>
                          </div>
                        </div>
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Usage Description (When AI should send this voice note)</label>
                        <input
                          type="text"
                          value={vn.description || ""}
                          onChange={(e) => {
                            const val = e.target.value;
                            setMediaAssets((prev) => {
                              const next = [...(prev.voiceNotes || [])];
                              next[idx] = { ...next[idx], description: val };
                              return { ...prev, voiceNotes: next };
                            });
                          }}
                          placeholder="e.g. Warm founder audio memo, share when lead asks if they will get personal help"
                          className="w-full p-2 rounded-lg border border-slate-200 bg-white"
                        />
                      </div>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() =>
                      setMediaAssets((prev) => ({
                        ...prev,
                        voiceNotes: [
                          ...(prev.voiceNotes || []),
                          { id: `vn-${Date.now()}`, title: "", url: "", description: "" },
                        ],
                      }))
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-violet-50 text-violet-700 hover:bg-violet-100 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Another Voice Note</span>
                  </button>
                </div>
              )}
            </div>

            {/* 4. Testimonials & Case Studies */}
            <div className="border border-slate-200/70 rounded-xl overflow-hidden">
              <button
                type="button"
                onClick={() => toggleAccordion("testimonials")}
                className="w-full px-4 py-3 bg-slate-50/60 hover:bg-slate-50 flex items-center justify-between text-left text-xs font-bold text-slate-800 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-amber-600" />
                  <span>Testimonials &amp; Proof ({mediaAssets.testimonials?.length || 0} stories)</span>
                </div>
                {expandedSections.testimonials ? <ChevronDown className="w-4 h-4 text-slate-400" /> : <ChevronRight className="w-4 h-4 text-slate-400" />}
              </button>
              {expandedSections.testimonials && (
                <div className="p-4 bg-white space-y-3 border-t border-slate-100">
                  {(mediaAssets.testimonials || []).map((t, idx) => (
                    <div key={t.id || idx} className="p-3 rounded-xl border border-slate-200/80 bg-slate-50/50 space-y-2 text-xs relative">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-700">Testimonial #{idx + 1}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setMediaAssets((prev) => ({
                              ...prev,
                              testimonials: (prev.testimonials || []).filter((_, i) => i !== idx),
                            }))
                          }
                          className="text-slate-400 hover:text-red-600 cursor-pointer p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <div>
                          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Client / Author Name</label>
                          <input
                            type="text"
                            value={t.author || t.title || ""}
                            onChange={(e) => {
                              const val = e.target.value;
                              setMediaAssets((prev) => {
                                const next = [...(prev.testimonials || [])];
                                next[idx] = { ...next[idx], author: val, title: val };
                                return { ...prev, testimonials: next };
                              });
                            }}
                            placeholder="e.g. Sarah J. (Agency Founder)"
                            className="w-full p-2 rounded-lg border border-slate-200 bg-white"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Proof URL or Upload (Image / PDF)</label>
                          <div className="flex items-center gap-1.5">
                            <input
                              type="url"
                              value={t.url || ""}
                              onChange={(e) => {
                                const val = e.target.value;
                                setMediaAssets((prev) => {
                                  const next = [...(prev.testimonials || [])];
                                  next[idx] = { ...next[idx], url: val };
                                  return { ...prev, testimonials: next };
                                });
                              }}
                              placeholder="https://... or upload review screenshot"
                              className="flex-1 p-2 rounded-lg border border-slate-200 bg-white"
                            />
                            <label className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg bg-amber-50 text-amber-700 hover:bg-amber-100 font-semibold border border-amber-200 transition-colors cursor-pointer shrink-0">
                              {isUploading === `test-${idx}` ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <UploadCloud className="w-3.5 h-3.5" />
                              )}
                              <span>{isUploading === `test-${idx}` ? "Uploading..." : "Upload"}</span>
                              <input
                                type="file"
                                accept="image/*,.pdf"
                                className="hidden"
                                disabled={isUploading === `test-${idx}`}
                                onChange={(e) => {
                                  const f = e.target.files?.[0];
                                  if (f) {
                                    handleFileUpload(f, `test-${idx}`, (url) => {
                                      setMediaAssets((prev) => {
                                        const next = [...(prev.testimonials || [])];
                                        next[idx] = { ...next[idx], url, author: next[idx]?.author || f.name };
                                        return { ...prev, testimonials: next };
                                      });
                                    });
                                  }
                                }}
                              />
                            </label>
                          </div>
                        </div>
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Result &amp; Usage Description (When AI should share this story)</label>
                        <input
                          type="text"
                          value={t.description || ""}
                          onChange={(e) => {
                            const val = e.target.value;
                            setMediaAssets((prev) => {
                              const next = [...(prev.testimonials || [])];
                              next[idx] = { ...next[idx], description: val };
                              return { ...prev, testimonials: next };
                            });
                          }}
                          placeholder="e.g. Scaled from $8k to $42k/mo in 60 days, share when lead expresses skepticism about speed of results"
                          className="w-full p-2 rounded-lg border border-slate-200 bg-white"
                        />
                      </div>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() =>
                      setMediaAssets((prev) => ({
                        ...prev,
                        testimonials: [
                          ...(prev.testimonials || []),
                          { id: `t-${Date.now()}`, author: "", url: "", description: "" },
                        ],
                      }))
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-50 text-amber-700 hover:bg-amber-100 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Another Testimonial</span>
                  </button>
                </div>
              )}
            </div>

            {/* 5. Booking Calendars */}
            <div className="border border-slate-200/70 rounded-xl overflow-hidden">
              <button
                type="button"
                onClick={() => toggleAccordion("calendars")}
                className="w-full px-4 py-3 bg-slate-50/60 hover:bg-slate-50 flex items-center justify-between text-left text-xs font-bold text-slate-800 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-blue-600" />
                  <span>Booking Calendars ({mediaAssets.bookingCalendars?.length || 0} links)</span>
                </div>
                {expandedSections.calendars ? <ChevronDown className="w-4 h-4 text-slate-400" /> : <ChevronRight className="w-4 h-4 text-slate-400" />}
              </button>
              {expandedSections.calendars && (
                <div className="p-4 bg-white space-y-3 border-t border-slate-100">
                  {(mediaAssets.bookingCalendars || []).map((b, idx) => (
                    <div key={b.id || idx} className="p-3 rounded-xl border border-slate-200/70 bg-slate-50/50 space-y-2 text-xs relative">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-700">Calendar #{idx + 1}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setMediaAssets((prev) => ({
                              ...prev,
                              bookingCalendars: (prev.bookingCalendars || []).filter((_, i) => i !== idx),
                            }))
                          }
                          className="text-slate-400 hover:text-red-600 cursor-pointer p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <div>
                          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Calendar Title</label>
                          <input
                            type="text"
                            value={b.title || ""}
                            onChange={(e) => {
                              const val = e.target.value;
                              setMediaAssets((prev) => {
                                const next = [...(prev.bookingCalendars || [])];
                                next[idx] = { ...next[idx], title: val };
                                return { ...prev, bookingCalendars: next };
                              });
                            }}
                            placeholder="Title (e.g. 15-Min Discovery Call)"
                            className="w-full p-2 rounded-lg border border-slate-200 bg-white"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Calendar URL</label>
                          <input
                            type="url"
                            value={b.url || ""}
                            onChange={(e) => {
                              const val = e.target.value;
                              setMediaAssets((prev) => {
                                const next = [...(prev.bookingCalendars || [])];
                                next[idx] = { ...next[idx], url: val };
                                return { ...prev, bookingCalendars: next };
                              });
                            }}
                            placeholder="https://cal.com/founder/15min"
                            className="w-full p-2 rounded-lg border border-slate-200 bg-white"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Description / When AI should share this link</label>
                        <input
                          type="text"
                          value={b.description || ""}
                          onChange={(e) => {
                            const val = e.target.value;
                            setMediaAssets((prev) => {
                              const next = [...(prev.bookingCalendars || [])];
                              next[idx] = { ...next[idx], description: val };
                              return { ...prev, bookingCalendars: next };
                            });
                          }}
                          placeholder="e.g. Share when prospect agrees to a 1-on-1 strategy session or meets qualification criteria"
                          className="w-full p-2 rounded-lg border border-slate-200 bg-white"
                        />
                      </div>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() =>
                      setMediaAssets((prev) => ({
                        ...prev,
                        bookingCalendars: [
                          ...(prev.bookingCalendars || []),
                          { id: `book-${Date.now()}`, title: "Discovery Call", url: "", description: "Share when prospect is qualified for a call" },
                        ],
                      }))
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Another Booking Link</span>
                  </button>
                </div>
              )}
            </div>

            {/* 6. Payment Checkout Links */}
            <div className="border border-slate-200/70 rounded-xl overflow-hidden">
              <button
                type="button"
                onClick={() => toggleAccordion("checkout")}
                className="w-full px-4 py-3 bg-slate-50/60 hover:bg-slate-50 flex items-center justify-between text-left text-xs font-bold text-slate-800 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-emerald-600" />
                  <span>Payment Checkout Links ({mediaAssets.checkoutLinks?.length || 0} links)</span>
                </div>
                {expandedSections.checkout ? <ChevronDown className="w-4 h-4 text-slate-400" /> : <ChevronRight className="w-4 h-4 text-slate-400" />}
              </button>
              {expandedSections.checkout && (
                <div className="p-4 bg-white space-y-3 border-t border-slate-100">
                  {(mediaAssets.checkoutLinks || []).map((c, idx) => (
                    <div key={c.id || idx} className="p-3 rounded-xl border border-slate-200/70 bg-slate-50/50 space-y-2 text-xs relative">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-700">Checkout Link #{idx + 1}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setMediaAssets((prev) => ({
                              ...prev,
                              checkoutLinks: (prev.checkoutLinks || []).filter((_, i) => i !== idx),
                            }))
                          }
                          className="text-slate-400 hover:text-red-600 cursor-pointer p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <div>
                          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Plan / Offer Title</label>
                          <input
                            type="text"
                            value={c.title || ""}
                            onChange={(e) => {
                              const val = e.target.value;
                              setMediaAssets((prev) => {
                                const next = [...(prev.checkoutLinks || [])];
                                next[idx] = { ...next[idx], title: val };
                                return { ...prev, checkoutLinks: next };
                              });
                            }}
                            placeholder="Plan Name (e.g. Starter $99/mo)"
                            className="w-full p-2 rounded-lg border border-slate-200 bg-white"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Checkout URL</label>
                          <input
                            type="url"
                            value={c.url || ""}
                            onChange={(e) => {
                              const val = e.target.value;
                              setMediaAssets((prev) => {
                                const next = [...(prev.checkoutLinks || [])];
                                next[idx] = { ...next[idx], url: val };
                                return { ...prev, checkoutLinks: next };
                              });
                            }}
                            placeholder="https://buy.stripe.com/..."
                            className="w-full p-2 rounded-lg border border-slate-200 bg-white"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Description / When AI should share this link</label>
                        <input
                          type="text"
                          value={c.description || ""}
                          onChange={(e) => {
                            const val = e.target.value;
                            setMediaAssets((prev) => {
                              const next = [...(prev.checkoutLinks || [])];
                              next[idx] = { ...next[idx], description: val };
                              return { ...prev, checkoutLinks: next };
                            });
                          }}
                          placeholder="e.g. Direct purchase link, share when prospect asks how to sign up or join"
                          className="w-full p-2 rounded-lg border border-slate-200 bg-white"
                        />
                      </div>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() =>
                      setMediaAssets((prev) => ({
                        ...prev,
                        checkoutLinks: [
                          ...(prev.checkoutLinks || []),
                          { id: `pay-${Date.now()}`, title: "Main Offer", url: "", description: "Share when prospect explicitly asks to buy" },
                        ],
                      }))
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Another Checkout Link</span>
                  </button>
                </div>
              )}
            </div>

            {/* 7. Custom Asset Fields */}
            <div className="border border-slate-200/70 rounded-xl overflow-hidden">
              <button
                type="button"
                onClick={() => toggleAccordion("custom")}
                className="w-full px-4 py-3 bg-slate-50/60 hover:bg-slate-50 flex items-center justify-between text-left text-xs font-bold text-slate-800 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <Plus className="w-4 h-4 text-teal-600" />
                  <span>Custom Asset Fields ({mediaAssets.customAssets?.length || 0} fields)</span>
                </div>
                {expandedSections.custom ? <ChevronDown className="w-4 h-4 text-slate-400" /> : <ChevronRight className="w-4 h-4 text-slate-400" />}
              </button>
              {expandedSections.custom && (
                <div className="p-4 bg-white space-y-3 border-t border-slate-100">
                  {(mediaAssets.customAssets || []).map((ca, idx) => (
                    <div key={ca.id || idx} className="p-3 rounded-xl border border-slate-200/80 bg-slate-50/50 space-y-2 text-xs relative">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-700">Custom Field #{idx + 1}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setMediaAssets((prev) => ({
                              ...prev,
                              customAssets: (prev.customAssets || []).filter((_, i) => i !== idx),
                            }))
                          }
                          className="text-slate-400 hover:text-red-600 cursor-pointer p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <div>
                          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Field Name / Resource Title</label>
                          <input
                            type="text"
                            value={ca.title || ""}
                            onChange={(e) => {
                              const val = e.target.value;
                              setMediaAssets((prev) => {
                                const next = [...(prev.customAssets || [])];
                                next[idx] = { ...next[idx], title: val };
                                return { ...prev, customAssets: next };
                              });
                            }}
                            placeholder="e.g. Free Notion Client Portal Template"
                            className="w-full p-2 rounded-lg border border-slate-200 bg-white"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Resource URL or Upload File</label>
                          <div className="flex items-center gap-1.5">
                            <input
                              type="url"
                              value={ca.url || ""}
                              onChange={(e) => {
                                const val = e.target.value;
                                setMediaAssets((prev) => {
                                  const next = [...(prev.customAssets || [])];
                                  next[idx] = { ...next[idx], url: val };
                                  return { ...prev, customAssets: next };
                                });
                              }}
                              placeholder="https://... or upload file"
                              className="flex-1 p-2 rounded-lg border border-slate-200 bg-white"
                            />
                            <label className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg bg-teal-50 text-teal-700 hover:bg-teal-100 font-semibold border border-teal-200 transition-colors cursor-pointer shrink-0">
                              {isUploading === `custom-${idx}` ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <UploadCloud className="w-3.5 h-3.5" />
                              )}
                              <span>{isUploading === `custom-${idx}` ? "Uploading..." : "Upload"}</span>
                              <input
                                type="file"
                                className="hidden"
                                disabled={isUploading === `custom-${idx}`}
                                onChange={(e) => {
                                  const f = e.target.files?.[0];
                                  if (f) {
                                    handleFileUpload(f, `custom-${idx}`, (url) => {
                                      setMediaAssets((prev) => {
                                        const next = [...(prev.customAssets || [])];
                                        next[idx] = { ...next[idx], url, title: next[idx]?.title || f.name };
                                        return { ...prev, customAssets: next };
                                      });
                                    });
                                  }
                                }}
                              />
                            </label>
                          </div>
                        </div>
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Usage Description (When AI should share this custom asset)</label>
                        <input
                          type="text"
                          value={ca.description || ""}
                          onChange={(e) => {
                            const val = e.target.value;
                            setMediaAssets((prev) => {
                              const next = [...(prev.customAssets || [])];
                              next[idx] = { ...next[idx], description: val };
                              return { ...prev, customAssets: next };
                            });
                          }}
                          placeholder="e.g. Free gift for interested prospects, share when lead wants a resource before booking"
                          className="w-full p-2 rounded-lg border border-slate-200 bg-white"
                        />
                      </div>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() =>
                      setMediaAssets((prev) => ({
                        ...prev,
                        customAssets: [
                          ...(prev.customAssets || []),
                          { id: `ca-${Date.now()}`, title: "", url: "", description: "" },
                        ],
                      }))
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-50 text-teal-700 hover:bg-teal-100 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Another Custom Asset</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
  );
}
