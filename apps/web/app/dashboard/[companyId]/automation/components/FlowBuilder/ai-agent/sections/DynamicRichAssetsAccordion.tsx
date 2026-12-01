"use client";

import React from "react";
import {
  Calendar,
  ChevronDown,
  ChevronRight,
  DollarSign,
  ExternalLink,
  FileText,
  ImageIcon,
  Loader2,
  Music,
  Plus,
  Trash2,
  UploadCloud,
} from "lucide-react";
import {
  AiAgentNodeConfig,
  AiAgentBookingLink,
  AiAgentPaymentLink,
  AiAgentCustomAsset,
} from "@/lib/automation/ai-agent-types";

interface DynamicRichAssetsAccordionProps {
  config: AiAgentNodeConfig;
  setConfig: (next: AiAgentNodeConfig) => void;
  openAccordion: string | null;
  toggleAccordion: (section: string) => void;
  isUploading: string | null;
  uploadError: string | null;
  setUploadError: React.Dispatch<React.SetStateAction<string | null>>;
  handleFileUpload: (
    file: File,
    folder: string,
    uploadKey: string,
    onSuccess: (url: string) => void
  ) => Promise<void>;
}

export function DynamicRichAssetsAccordion({
  config,
  setConfig,
  openAccordion,
  toggleAccordion,
  isUploading,
  uploadError,
  setUploadError,
  handleFileUpload,
}: DynamicRichAssetsAccordionProps) {
  const assets = config.assets || {};

  return (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-800">
                Dynamic Rich Assets Accordion
              </label>
              <span className="text-[10px] text-violet-600 bg-violet-50 px-2 py-0.5 rounded-full font-semibold border border-violet-200">
                Max 1 Asset Per Turn
              </span>
            </div>

            {uploadError && (
              <div className="p-2.5 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-center justify-between">
                <span>{uploadError}</span>
                <button
                  type="button"
                  onClick={() => setUploadError(null)}
                  className="text-red-500 font-bold hover:text-red-700 cursor-pointer"
                >
                  ✕
                </button>
              </div>
            )}

            <div className="border border-slate-200 rounded-2xl divide-y divide-slate-100 overflow-hidden bg-white shadow-xs">
              {/* A. Video Walkthroughs */}
              <div>
                <button
                  type="button"
                  onClick={() => toggleAccordion("video")}
                  className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-slate-50 cursor-pointer"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="p-1.5 rounded-lg bg-blue-50 text-blue-600">
                      <ExternalLink className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-800">Video Walkthroughs</p>
                      <p className="text-[11px] text-slate-500 truncate max-w-[240px]">
                        {(assets.videos?.length || (assets.videoUrl ? 1 : 0))} video walkthroughs configured
                      </p>
                    </div>
                  </div>
                  {openAccordion === "video" ? <ChevronDown className="w-4 h-4 text-slate-400" /> : <ChevronRight className="w-4 h-4 text-slate-400" />}
                </button>
                {openAccordion === "video" && (
                  <div className="px-4 pb-4 space-y-3 bg-slate-50/60 pt-2 border-t border-slate-100">
                    {(() => {
                      const videosList = Array.isArray(assets.videos) && assets.videos.length > 0
                        ? assets.videos
                        : (assets.videoUrl ? [{ id: "v_init", title: "Product Tour", url: assets.videoUrl, description: assets.videoDescription || "" }] : []);

                      return (
                        <>
                          {videosList.map((v, idx) => (
                            <div key={v.id || idx} className="p-3 bg-white rounded-xl border border-slate-200 space-y-2 relative text-xs">
                              <button
                                type="button"
                                onClick={() => {
                                  const updated = videosList.filter((_, i) => i !== idx);
                                  setConfig({
                                    ...config,
                                    assets: {
                                      ...assets,
                                      videos: updated,
                                      videoUrl: updated[0]?.url || "",
                                      videoDescription: updated[0]?.description || "",
                                    },
                                  });
                                }}
                                className="absolute top-2 right-2 text-slate-400 hover:text-red-600 cursor-pointer p-1"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                <div>
                                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Title</label>
                                  <input
                                    type="text"
                                    value={v.title || ""}
                                    onChange={(e) => {
                                      const updated = [...videosList];
                                      updated[idx] = { ...updated[idx], title: e.target.value };
                                      setConfig({
                                        ...config,
                                        assets: {
                                          ...assets,
                                          videos: updated,
                                          videoUrl: updated[0]?.url || "",
                                          videoDescription: updated[0]?.description || "",
                                        },
                                      });
                                    }}
                                    placeholder="e.g. 5-Min Product Demo"
                                    className="w-full text-xs border border-slate-200 rounded px-2 py-1.5 bg-white focus:outline-none focus:ring-1 focus:ring-violet-500"
                                  />
                                </div>
                                <div>
                                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Video URL (Loom / YouTube / MP4)</label>
                                  <input
                                    type="url"
                                    value={v.url || ""}
                                    onChange={(e) => {
                                      const updated = [...videosList];
                                      updated[idx] = { ...updated[idx], url: e.target.value };
                                      setConfig({
                                        ...config,
                                        assets: {
                                          ...assets,
                                          videos: updated,
                                          videoUrl: updated[0]?.url || "",
                                          videoDescription: updated[0]?.description || "",
                                        },
                                      });
                                    }}
                                    placeholder="https://loom.com/share/..."
                                    className="w-full text-xs border border-slate-200 rounded px-2 py-1.5 bg-white focus:outline-none focus:ring-1 focus:ring-violet-500"
                                  />
                                </div>
                              </div>
                              <div>
                                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Usage Description (When AI should share this)</label>
                                <input
                                  type="text"
                                  value={v.description || ""}
                                  onChange={(e) => {
                                    const updated = [...videosList];
                                    updated[idx] = { ...updated[idx], description: e.target.value };
                                    setConfig({
                                      ...config,
                                      assets: {
                                        ...assets,
                                        videos: updated,
                                        videoUrl: updated[0]?.url || "",
                                        videoDescription: updated[0]?.description || "",
                                      },
                                    });
                                  }}
                                  placeholder="e.g. 10-minute client case study, share when lead asks how the platform works"
                                  className="w-full text-xs border border-slate-200 rounded px-2 py-1.5 bg-white focus:outline-none focus:ring-1 focus:ring-violet-500"
                                />
                              </div>
                            </div>
                          ))}
                          <button
                            type="button"
                            onClick={() => {
                              const updated = [
                                ...videosList,
                                { id: `v_${Date.now()}`, title: "Video Walkthrough", url: "", description: "Share when prospect asks how it works" },
                              ];
                              setConfig({
                                ...config,
                                assets: {
                                  ...assets,
                                  videos: updated,
                                  videoUrl: updated[0]?.url || "",
                                  videoDescription: updated[0]?.description || "",
                                },
                              });
                            }}
                            className="w-full py-1.5 border border-dashed border-slate-300 hover:border-violet-400 text-xs text-slate-600 hover:text-violet-700 rounded-lg flex items-center justify-center gap-1 bg-white cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Add Another Video</span>
                          </button>
                        </>
                      );
                    })()}
                  </div>
                )}
              </div>

              {/* B. Image Gallery */}
              <div>
                <button
                  type="button"
                  onClick={() => toggleAccordion("images")}
                  className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-slate-50 cursor-pointer"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600">
                      <ImageIcon className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-800">Image Gallery</p>
                      <p className="text-[11px] text-slate-500">
                        {(assets.images || []).length} images configured
                      </p>
                    </div>
                  </div>
                  {openAccordion === "images" ? <ChevronDown className="w-4 h-4 text-slate-400" /> : <ChevronRight className="w-4 h-4 text-slate-400" />}
                </button>
                {openAccordion === "images" && (
                  <div className="px-4 pb-4 space-y-3 bg-slate-50/60 pt-2 border-t border-slate-100">
                    {(assets.images || []).map((img, idx) => (
                      <div key={img.id || idx} className="p-3 bg-white rounded-xl border border-slate-200 space-y-2 relative text-xs">
                        <button
                          type="button"
                          onClick={() => {
                            const updated = (assets.images || []).filter((_, i) => i !== idx);
                            setConfig({ ...config, assets: { ...assets, images: updated } });
                          }}
                          className="absolute top-2 right-2 text-slate-400 hover:text-red-600 cursor-pointer p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <div>
                            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Image Title / Label</label>
                            <input
                              type="text"
                              value={img.title || img.name || ""}
                              onChange={(e) => {
                                const updated = [...(assets.images || [])];
                                updated[idx] = { ...updated[idx], title: e.target.value };
                                setConfig({ ...config, assets: { ...assets, images: updated } });
                              }}
                              placeholder="e.g. Client Revenue Dashboard"
                              className="w-full text-xs border border-slate-200 rounded px-2 py-1.5 bg-white focus:outline-none focus:ring-1 focus:ring-violet-500"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Image URL or Upload</label>
                            <div className="flex items-center gap-1.5">
                              <input
                                type="url"
                                value={img.url || ""}
                                onChange={(e) => {
                                  const updated = [...(assets.images || [])];
                                  updated[idx] = { ...updated[idx], url: e.target.value };
                                  setConfig({ ...config, assets: { ...assets, images: updated } });
                                }}
                                placeholder="https://... or upload"
                                className="flex-1 text-xs border border-slate-200 rounded px-2 py-1.5 bg-white focus:outline-none focus:ring-1 focus:ring-violet-500"
                              />
                              <label className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 font-semibold border border-emerald-200 transition-colors cursor-pointer shrink-0 text-xs">
                                {isUploading === `img_auto_${idx}` ? (
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                ) : (
                                  <UploadCloud className="w-3.5 h-3.5" />
                                )}
                                <span>{isUploading === `img_auto_${idx}` ? "Uploading..." : "Upload"}</span>
                                <input
                                  type="file"
                                  accept="image/*"
                                  className="hidden"
                                  disabled={isUploading === `img_auto_${idx}`}
                                  onChange={(e) => {
                                    const f = e.target.files?.[0];
                                    if (f) {
                                      handleFileUpload(f, "media", `img_auto_${idx}`, (url) => {
                                        const updated = [...(assets.images || [])];
                                        updated[idx] = { ...updated[idx], url, title: updated[idx]?.title || f.name };
                                        setConfig({ ...config, assets: { ...assets, images: updated } });
                                      });
                                    }
                                  }}
                                />
                              </label>
                            </div>
                          </div>
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Usage Description (What this image shows / when to send)</label>
                          <input
                            type="text"
                            value={img.description || ""}
                            onChange={(e) => {
                              const updated = [...(assets.images || [])];
                              updated[idx] = { ...updated[idx], description: e.target.value };
                              setConfig({ ...config, assets: { ...assets, images: updated } });
                            }}
                            placeholder="e.g. Visual before/after transformation proof, share when lead asks for before/after"
                            className="w-full text-xs border border-slate-200 rounded px-2 py-1.5 bg-white focus:outline-none focus:ring-1 focus:ring-violet-500"
                          />
                        </div>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() => {
                        const current = assets.images || [];
                        setConfig({
                          ...config,
                          assets: {
                            ...assets,
                            images: [...current, { id: `img_${Date.now()}`, title: "", url: "", description: "" }],
                          },
                        });
                      }}
                      className="w-full py-1.5 border border-dashed border-slate-300 hover:border-violet-400 text-xs text-slate-600 hover:text-violet-700 rounded-lg flex items-center justify-center gap-1 bg-white cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Another Image</span>
                    </button>
                  </div>
                )}
              </div>

              {/* C. Voice Notes */}
              <div>
                <button
                  type="button"
                  onClick={() => toggleAccordion("voice")}
                  className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-slate-50 cursor-pointer"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="p-1.5 rounded-lg bg-purple-50 text-purple-600">
                      <Music className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-800">Voice Note Audio</p>
                      <p className="text-[11px] text-slate-500">
                        {(assets.voiceNotes || []).length} voice notes configured
                      </p>
                    </div>
                  </div>
                  {openAccordion === "voice" ? <ChevronDown className="w-4 h-4 text-slate-400" /> : <ChevronRight className="w-4 h-4 text-slate-400" />}
                </button>
                {openAccordion === "voice" && (
                  <div className="px-4 pb-4 space-y-3 bg-slate-50/60 pt-2 border-t border-slate-100">
                    {(assets.voiceNotes || []).map((v, idx) => (
                      <div key={v.id || idx} className="p-3 bg-white rounded-xl border border-slate-200 space-y-2 relative text-xs">
                        <button
                          type="button"
                          onClick={() => {
                            const updated = (assets.voiceNotes || []).filter((_, i) => i !== idx);
                            setConfig({ ...config, assets: { ...assets, voiceNotes: updated } });
                          }}
                          className="absolute top-2 right-2 text-slate-400 hover:text-red-600 cursor-pointer p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <div>
                            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Voice Note Title</label>
                            <input
                              type="text"
                              value={v.title || v.name || ""}
                              onChange={(e) => {
                                const updated = [...(assets.voiceNotes || [])];
                                updated[idx] = { ...updated[idx], title: e.target.value };
                                setConfig({ ...config, assets: { ...assets, voiceNotes: updated } });
                              }}
                              placeholder="e.g. Founder Welcome Audio Memo"
                              className="w-full text-xs border border-slate-200 rounded px-2 py-1.5 bg-white focus:outline-none focus:ring-1 focus:ring-violet-500"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Audio URL or Upload</label>
                            <div className="flex items-center gap-1.5">
                              <input
                                type="url"
                                value={v.url || ""}
                                onChange={(e) => {
                                  const updated = [...(assets.voiceNotes || [])];
                                  updated[idx] = { ...updated[idx], url: e.target.value };
                                  setConfig({ ...config, assets: { ...assets, voiceNotes: updated } });
                                }}
                                placeholder="https://... or upload audio"
                                className="flex-1 text-xs border border-slate-200 rounded px-2 py-1.5 bg-white focus:outline-none focus:ring-1 focus:ring-violet-500"
                              />
                              <label className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-purple-50 text-purple-700 hover:bg-purple-100 font-semibold border border-purple-200 transition-colors cursor-pointer shrink-0 text-xs">
                                {isUploading === `voice_auto_${idx}` ? (
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                ) : (
                                  <UploadCloud className="w-3.5 h-3.5" />
                                )}
                                <span>{isUploading === `voice_auto_${idx}` ? "Uploading..." : "Upload"}</span>
                                <input
                                  type="file"
                                  accept="audio/*"
                                  className="hidden"
                                  disabled={isUploading === `voice_auto_${idx}`}
                                  onChange={(e) => {
                                    const f = e.target.files?.[0];
                                    if (f) {
                                      handleFileUpload(f, "media", `voice_auto_${idx}`, (url) => {
                                        const updated = [...(assets.voiceNotes || [])];
                                        updated[idx] = { ...updated[idx], url, title: updated[idx]?.title || f.name };
                                        setConfig({ ...config, assets: { ...assets, voiceNotes: updated } });
                                      });
                                    }
                                  }}
                                />
                              </label>
                            </div>
                          </div>
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Usage Description (When AI should send this voice note)</label>
                          <input
                            type="text"
                            value={v.description || ""}
                            onChange={(e) => {
                              const updated = [...(assets.voiceNotes || [])];
                              updated[idx] = { ...updated[idx], description: e.target.value };
                              setConfig({ ...config, assets: { ...assets, voiceNotes: updated } });
                            }}
                            placeholder="e.g. Warm founder audio greeting, share when lead asks if they will get personal help"
                            className="w-full text-xs border border-slate-200 rounded px-2 py-1.5 bg-white focus:outline-none focus:ring-1 focus:ring-violet-500"
                          />
                        </div>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() => {
                        const current = assets.voiceNotes || [];
                        setConfig({
                          ...config,
                          assets: {
                            ...assets,
                            voiceNotes: [...current, { id: `vn_${Date.now()}`, title: "", url: "", description: "" }],
                          },
                        });
                      }}
                      className="w-full py-1.5 border border-dashed border-slate-300 hover:border-violet-400 text-xs text-slate-600 hover:text-violet-700 rounded-lg flex items-center justify-center gap-1 bg-white cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Another Voice Note</span>
                    </button>
                  </div>
                )}
              </div>

              {/* D. Testimonials & Case Studies */}
              <div>
                <button
                  type="button"
                  onClick={() => toggleAccordion("testimonials")}
                  className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-slate-50 cursor-pointer"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="p-1.5 rounded-lg bg-amber-50 text-amber-600">
                      <FileText className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-800">Testimonials &amp; Case Studies</p>
                      <p className="text-[11px] text-slate-500">
                        {(assets.testimonials || []).length} proof assets configured
                      </p>
                    </div>
                  </div>
                  {openAccordion === "testimonials" ? <ChevronDown className="w-4 h-4 text-slate-400" /> : <ChevronRight className="w-4 h-4 text-slate-400" />}
                </button>
                {openAccordion === "testimonials" && (
                  <div className="px-4 pb-4 space-y-3 bg-slate-50/60 pt-2 border-t border-slate-100">
                    {(assets.testimonials || []).map((t, idx) => (
                      <div key={t.id || idx} className="p-3 bg-white rounded-xl border border-slate-200 space-y-2 relative text-xs">
                        <button
                          type="button"
                          onClick={() => {
                            const updated = (assets.testimonials || []).filter((_, i) => i !== idx);
                            setConfig({ ...config, assets: { ...assets, testimonials: updated } });
                          }}
                          className="absolute top-2 right-2 text-slate-400 hover:text-red-600 cursor-pointer p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <div>
                            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Client / Author Name</label>
                            <input
                              type="text"
                              value={t.author || t.title || t.name || ""}
                              onChange={(e) => {
                                const updated = [...(assets.testimonials || [])];
                                updated[idx] = { ...updated[idx], author: e.target.value, title: e.target.value };
                                setConfig({ ...config, assets: { ...assets, testimonials: updated } });
                              }}
                              placeholder="e.g. Sarah J. (Agency Founder)"
                              className="w-full text-xs border border-slate-200 rounded px-2 py-1.5 bg-white focus:outline-none focus:ring-1 focus:ring-violet-500"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Proof URL or Upload (Image / PDF)</label>
                            <div className="flex items-center gap-1.5">
                              <input
                                type="url"
                                value={t.url || ""}
                                onChange={(e) => {
                                  const updated = [...(assets.testimonials || [])];
                                  updated[idx] = { ...updated[idx], url: e.target.value };
                                  setConfig({ ...config, assets: { ...assets, testimonials: updated } });
                                }}
                                placeholder="https://... or upload review proof"
                                className="flex-1 text-xs border border-slate-200 rounded px-2 py-1.5 bg-white focus:outline-none focus:ring-1 focus:ring-violet-500"
                              />
                              <label className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-50 text-amber-700 hover:bg-amber-100 font-semibold border border-amber-200 transition-colors cursor-pointer shrink-0 text-xs">
                                {isUploading === `test_auto_${idx}` ? (
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                ) : (
                                  <UploadCloud className="w-3.5 h-3.5" />
                                )}
                                <span>{isUploading === `test_auto_${idx}` ? "Uploading..." : "Upload"}</span>
                                <input
                                  type="file"
                                  accept="image/*,.pdf"
                                  className="hidden"
                                  disabled={isUploading === `test_auto_${idx}`}
                                  onChange={(e) => {
                                    const f = e.target.files?.[0];
                                    if (f) {
                                      handleFileUpload(f, "testimonials", `test_auto_${idx}`, (url) => {
                                        const updated = [...(assets.testimonials || [])];
                                        updated[idx] = { ...updated[idx], url, author: updated[idx]?.author || f.name };
                                        setConfig({ ...config, assets: { ...assets, testimonials: updated } });
                                      });
                                    }
                                  }}
                                />
                              </label>
                            </div>
                          </div>
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Result &amp; Usage Description (When AI should share this story)</label>
                          <input
                            type="text"
                            value={t.description || ""}
                            onChange={(e) => {
                              const updated = [...(assets.testimonials || [])];
                              updated[idx] = { ...updated[idx], description: e.target.value };
                              setConfig({ ...config, assets: { ...assets, testimonials: updated } });
                            }}
                            placeholder="e.g. Scaled from $8k to $42k/mo in 60 days, share when lead expresses skepticism about speed of results"
                            className="w-full text-xs border border-slate-200 rounded px-2 py-1.5 bg-white focus:outline-none focus:ring-1 focus:ring-violet-500"
                          />
                        </div>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() => {
                        const current = assets.testimonials || [];
                        setConfig({
                          ...config,
                          assets: {
                            ...assets,
                            testimonials: [...current, { id: `t_${Date.now()}`, author: "", url: "", description: "" }],
                          },
                        });
                      }}
                      className="w-full py-1.5 border border-dashed border-slate-300 hover:border-violet-400 text-xs text-slate-600 hover:text-violet-700 rounded-lg flex items-center justify-center gap-1 bg-white cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Another Testimonial</span>
                    </button>
                  </div>
                )}
              </div>

              {/* E. Booking Calendars */}
              <div>
                <button
                  type="button"
                  onClick={() => toggleAccordion("booking")}
                  className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-slate-50 cursor-pointer"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="p-1.5 rounded-lg bg-indigo-50 text-indigo-600">
                      <Calendar className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-800">Booking Calendars</p>
                      <p className="text-[11px] text-slate-500">
                        {(assets.bookingLinks || assets.bookingCalendars || []).length} links configured
                      </p>
                    </div>
                  </div>
                  {openAccordion === "booking" ? <ChevronDown className="w-4 h-4 text-slate-400" /> : <ChevronRight className="w-4 h-4 text-slate-400" />}
                </button>
                {openAccordion === "booking" && (
                  <div className="px-4 pb-4 space-y-3 bg-slate-50/60 pt-2 border-t border-slate-100">
                    {(() => {
                      const calList = Array.isArray(assets.bookingLinks) && assets.bookingLinks.length > 0
                        ? assets.bookingLinks
                        : (Array.isArray(assets.bookingCalendars) ? assets.bookingCalendars : []);

                      return (
                        <>
                          {calList.map((b, idx) => (
                            <div key={b.id || idx} className="p-3 bg-white rounded-xl border border-slate-200 space-y-2 relative text-xs">
                              <button
                                type="button"
                                onClick={() => {
                                  const updated = calList.filter((_, i) => i !== idx);
                                  setConfig({ ...config, assets: { ...assets, bookingLinks: updated, bookingCalendars: updated } });
                                }}
                                className="absolute top-2 right-2 text-slate-400 hover:text-red-600 cursor-pointer p-1"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                <div>
                                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Calendar Title</label>
                                  <input
                                    type="text"
                                    value={b.title || ""}
                                    onChange={(e) => {
                                      const updated = [...calList];
                                      updated[idx] = { ...updated[idx], title: e.target.value };
                                      setConfig({ ...config, assets: { ...assets, bookingLinks: updated, bookingCalendars: updated } });
                                    }}
                                    placeholder="e.g. 15-Minute Discovery Call"
                                    className="w-full text-xs border border-slate-200 rounded px-2 py-1.5 bg-white focus:outline-none focus:ring-1 focus:ring-violet-500"
                                  />
                                </div>
                                <div>
                                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Calendar URL</label>
                                  <input
                                    type="url"
                                    value={b.url || ""}
                                    onChange={(e) => {
                                      const updated = [...calList];
                                      updated[idx] = { ...updated[idx], url: e.target.value };
                                      setConfig({ ...config, assets: { ...assets, bookingLinks: updated, bookingCalendars: updated } });
                                    }}
                                    placeholder="https://cal.com/founder/15min"
                                    className="w-full text-xs border border-slate-200 rounded px-2 py-1.5 bg-white focus:outline-none focus:ring-1 focus:ring-violet-500"
                                  />
                                </div>
                              </div>
                              <div>
                                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Usage Description (When AI should share this link)</label>
                                <input
                                  type="text"
                                  value={b.description || ""}
                                  onChange={(e) => {
                                    const updated = [...calList];
                                    updated[idx] = { ...updated[idx], description: e.target.value };
                                    setConfig({ ...config, assets: { ...assets, bookingLinks: updated, bookingCalendars: updated } });
                                  }}
                                  placeholder="e.g. Share when solo founder agrees to a discovery call or meets qualifying criteria"
                                  className="w-full text-xs border border-slate-200 rounded px-2 py-1.5 bg-white focus:outline-none focus:ring-1 focus:ring-violet-500"
                                />
                              </div>
                            </div>
                          ))}
                          <button
                            type="button"
                            onClick={() => {
                              const newLink: AiAgentBookingLink = {
                                id: `b_${Date.now()}`,
                                title: "Discovery Call",
                                url: "",
                                description: "Share when prospect agrees to a call",
                              };
                              const updated = [...calList, newLink];
                              setConfig({ ...config, assets: { ...assets, bookingLinks: updated, bookingCalendars: updated } });
                            }}
                            className="w-full py-1.5 border border-dashed border-slate-300 hover:border-violet-400 text-xs text-slate-600 hover:text-violet-700 rounded-lg flex items-center justify-center gap-1 bg-white cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Add Another Booking Link</span>
                          </button>
                        </>
                      );
                    })()}
                  </div>
                )}
              </div>

              {/* F. Payment Checkout Links */}
              <div>
                <button
                  type="button"
                  onClick={() => toggleAccordion("payment")}
                  className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-slate-50 cursor-pointer"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="p-1.5 rounded-lg bg-rose-50 text-rose-600">
                      <DollarSign className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-800">Payment Checkout Links</p>
                      <p className="text-[11px] text-slate-500">
                        {(assets.paymentLinks || assets.checkoutLinks || []).length} links configured
                      </p>
                    </div>
                  </div>
                  {openAccordion === "payment" ? <ChevronDown className="w-4 h-4 text-slate-400" /> : <ChevronRight className="w-4 h-4 text-slate-400" />}
                </button>
                {openAccordion === "payment" && (
                  <div className="px-4 pb-4 space-y-3 bg-slate-50/60 pt-2 border-t border-slate-100">
                    {(() => {
                      const payList = Array.isArray(assets.paymentLinks) && assets.paymentLinks.length > 0
                        ? assets.paymentLinks
                        : (Array.isArray(assets.checkoutLinks) ? assets.checkoutLinks : []);

                      return (
                        <>
                          {payList.map((p, idx) => (
                            <div key={p.id || idx} className="p-3 bg-white rounded-xl border border-slate-200 space-y-2 relative text-xs">
                              <button
                                type="button"
                                onClick={() => {
                                  const updated = payList.filter((_, i) => i !== idx);
                                  setConfig({ ...config, assets: { ...assets, paymentLinks: updated, checkoutLinks: updated } });
                                }}
                                className="absolute top-2 right-2 text-slate-400 hover:text-red-600 cursor-pointer p-1"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                <div>
                                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Offer Title</label>
                                  <input
                                    type="text"
                                    value={p.title || ""}
                                    onChange={(e) => {
                                      const updated = [...payList];
                                      updated[idx] = { ...updated[idx], title: e.target.value };
                                      setConfig({ ...config, assets: { ...assets, paymentLinks: updated, checkoutLinks: updated } });
                                    }}
                                    placeholder="e.g. Starter Plan ($99/mo)"
                                    className="w-full text-xs border border-slate-200 rounded px-2 py-1.5 bg-white focus:outline-none focus:ring-1 focus:ring-violet-500"
                                  />
                                </div>
                                <div>
                                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Checkout URL</label>
                                  <input
                                    type="url"
                                    value={p.url || ""}
                                    onChange={(e) => {
                                      const updated = [...payList];
                                      updated[idx] = { ...updated[idx], url: e.target.value };
                                      setConfig({ ...config, assets: { ...assets, paymentLinks: updated, checkoutLinks: updated } });
                                    }}
                                    placeholder="https://buy.stripe.com/test_starter"
                                    className="w-full text-xs border border-slate-200 rounded px-2 py-1.5 bg-white focus:outline-none focus:ring-1 focus:ring-violet-500"
                                  />
                                </div>
                              </div>
                              <div>
                                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Usage Description (When AI should share this link)</label>
                                <input
                                  type="text"
                                  value={p.description || ""}
                                  onChange={(e) => {
                                    const updated = [...payList];
                                    updated[idx] = { ...updated[idx], description: e.target.value };
                                    setConfig({ ...config, assets: { ...assets, paymentLinks: updated, checkoutLinks: updated } });
                                  }}
                                  placeholder="e.g. Share when lead explicitly asks how to join or purchase"
                                  className="w-full text-xs border border-slate-200 rounded px-2 py-1.5 bg-white focus:outline-none focus:ring-1 focus:ring-violet-500"
                                />
                              </div>
                            </div>
                          ))}
                          <button
                            type="button"
                            onClick={() => {
                              const newLink: AiAgentPaymentLink = {
                                id: `p_${Date.now()}`,
                                title: "Main Offer",
                                url: "",
                                description: "Share when prospect explicitly asks to buy",
                              };
                              const updated = [...payList, newLink];
                              setConfig({ ...config, assets: { ...assets, paymentLinks: updated, checkoutLinks: updated } });
                            }}
                            className="w-full py-1.5 border border-dashed border-slate-300 hover:border-violet-400 text-xs text-slate-600 hover:text-violet-700 rounded-lg flex items-center justify-center gap-1 bg-white cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Add Another Checkout Link</span>
                          </button>
                        </>
                      );
                    })()}
                  </div>
                )}
              </div>

              {/* G. Custom Asset Fields */}
              <div>
                <button
                  type="button"
                  onClick={() => toggleAccordion("custom")}
                  className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-slate-50 cursor-pointer"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="p-1.5 rounded-lg bg-teal-50 text-teal-600">
                      <Plus className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-800">Custom Asset Fields</p>
                      <p className="text-[11px] text-slate-500">
                        {(assets.customAssets || []).length} custom resources
                      </p>
                    </div>
                  </div>
                  {openAccordion === "custom" ? <ChevronDown className="w-4 h-4 text-slate-400" /> : <ChevronRight className="w-4 h-4 text-slate-400" />}
                </button>
                {openAccordion === "custom" && (
                  <div className="px-4 pb-4 space-y-3 bg-slate-50/60 pt-2 border-t border-slate-100">
                    {(assets.customAssets || []).map((c, idx) => (
                      <div key={c.id || idx} className="p-3 bg-white rounded-xl border border-slate-200 space-y-2 relative text-xs">
                        <button
                          type="button"
                          onClick={() => {
                            const updated = (assets.customAssets || []).filter((_, i) => i !== idx);
                            setConfig({ ...config, assets: { ...assets, customAssets: updated } });
                          }}
                          className="absolute top-2 right-2 text-slate-400 hover:text-red-600 cursor-pointer p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <div>
                            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Field Name / Resource Title</label>
                            <input
                              type="text"
                              value={c.title || ""}
                              onChange={(e) => {
                                const updated = [...(assets.customAssets || [])];
                                updated[idx] = { ...updated[idx], title: e.target.value };
                                setConfig({ ...config, assets: { ...assets, customAssets: updated } });
                              }}
                              placeholder="e.g. Free Notion Client Portal Template"
                              className="w-full text-xs border border-slate-200 rounded px-2 py-1.5 bg-white focus:outline-none focus:ring-1 focus:ring-violet-500"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Resource URL or Upload File</label>
                            <div className="flex items-center gap-1.5">
                              <input
                                type="url"
                                value={c.url || ""}
                                onChange={(e) => {
                                  const updated = [...(assets.customAssets || [])];
                                  updated[idx] = { ...updated[idx], url: e.target.value };
                                  setConfig({ ...config, assets: { ...assets, customAssets: updated } });
                                }}
                                placeholder="https://... or upload resource"
                                className="flex-1 text-xs border border-slate-200 rounded px-2 py-1.5 bg-white focus:outline-none focus:ring-1 focus:ring-violet-500"
                              />
                              <label className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-teal-50 text-teal-700 hover:bg-teal-100 font-semibold border border-teal-200 transition-colors cursor-pointer shrink-0 text-xs">
                                {isUploading === `ca_auto_${idx}` ? (
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                ) : (
                                  <UploadCloud className="w-3.5 h-3.5" />
                                )}
                                <span>{isUploading === `ca_auto_${idx}` ? "Uploading..." : "Upload"}</span>
                                <input
                                  type="file"
                                  className="hidden"
                                  disabled={isUploading === `ca_auto_${idx}`}
                                  onChange={(e) => {
                                    const f = e.target.files?.[0];
                                    if (f) {
                                      handleFileUpload(f, "media", `ca_auto_${idx}`, (url) => {
                                        const updated = [...(assets.customAssets || [])];
                                        updated[idx] = { ...updated[idx], url, title: updated[idx]?.title || f.name };
                                        setConfig({ ...config, assets: { ...assets, customAssets: updated } });
                                      });
                                    }
                                  }}
                                />
                              </label>
                            </div>
                          </div>
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Usage Description (When AI should share this resource)</label>
                          <input
                            type="text"
                            value={c.description || ""}
                            onChange={(e) => {
                              const updated = [...(assets.customAssets || [])];
                              updated[idx] = { ...updated[idx], description: e.target.value };
                              setConfig({ ...config, assets: { ...assets, customAssets: updated } });
                            }}
                            placeholder="e.g. Free gift for interested prospects, share when lead wants a resource before booking"
                            className="w-full text-xs border border-slate-200 rounded px-2 py-1.5 bg-white focus:outline-none focus:ring-1 focus:ring-violet-500"
                          />
                        </div>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() => {
                        const current = assets.customAssets || [];
                        const newAsset: AiAgentCustomAsset = {
                          id: `ca_${Date.now()}`,
                          title: "",
                          url: "",
                          description: "",
                        };
                        setConfig({ ...config, assets: { ...assets, customAssets: [...current, newAsset] } });
                      }}
                      className="w-full py-1.5 border border-dashed border-slate-300 hover:border-violet-400 text-xs text-slate-600 hover:text-violet-700 rounded-lg flex items-center justify-center gap-1 bg-white cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Custom Asset Field</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
  );
}
