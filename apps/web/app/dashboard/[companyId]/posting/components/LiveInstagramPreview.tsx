"use client";

import { useState, useMemo, useEffect } from "react";
import {
  Heart,
  MessageCircle,
  Send,
  Bookmark,
  MoreHorizontal,
  Play,
  Layers,
  Music,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

interface LiveInstagramPreviewProps {
  mediaType: "IMAGE" | "REEL" | "CAROUSEL" | "STORY";
  mediaUrls: string[];
  coverUrl?: string | null;
  caption: string;
  accountUsername: string;
  accountAvatar?: string | null;
}

export default function LiveInstagramPreview({
  mediaType,
  mediaUrls,
  coverUrl,
  caption,
  accountUsername,
  accountAvatar,
}: LiveInstagramPreviewProps) {
  const [activeSlide, setActiveSlide] = useState(0);
  const [showCoverPreview, setShowCoverPreview] = useState(false);
  const displayUsername = accountUsername || "your_brand";

  const validUrls = useMemo(() => {
    return mediaUrls.filter((u) => u && typeof u === "string" && u.trim().length > 0);
  }, [mediaUrls]);

  // Reset active slide if urls change or length shrinks
  useEffect(() => {
    if (activeSlide >= validUrls.length && validUrls.length > 0) {
      setActiveSlide(0);
    }
  }, [validUrls.length, activeSlide]);

  const displayMedia =
    validUrls[activeSlide] ||
    validUrls[0] ||
    "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80";

  const isVideo = /\.(mp4|mov|webm)($|\?)/i.test(displayMedia);

  const formattedCaption = useMemo(() => {
    if (!caption) return "Write an engaging caption, hook your audience, and add hashtags to boost reach! ✨";
    return caption;
  }, [caption]);

  return (
    <div className="flex flex-col h-full bg-white/70 backdrop-blur-md rounded-2xl border border-slate-200/80 p-4 overflow-hidden shadow-2xs">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-200/80">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-xs font-bold text-slate-800 font-display">
            Live Instagram Preview
          </span>
        </div>
        <span className="text-[10px] font-mono text-blue-700 uppercase tracking-wider bg-blue-50 border border-blue-200/60 px-2 py-0.5 rounded-full font-semibold">
          {mediaType}
        </span>
      </div>

      {/* Phone Canvas Frame */}
      <div className="flex-1 flex justify-center items-start overflow-y-auto py-1">
        {mediaType === "STORY" ? (
          /* STORY MOCKUP (9:16 vertical) */
          <div className="relative w-[240px] h-[420px] bg-black rounded-3xl border-4 border-slate-800 overflow-hidden shadow-2xl flex flex-col justify-between p-3 text-white">
            {isVideo ? (
              <video
                src={displayMedia}
                className="absolute inset-0 w-full h-full object-cover"
                autoPlay
                loop
                muted
                playsInline
              />
            ) : (
              <img
                src={displayMedia}
                alt="Story Preview"
                className="absolute inset-0 w-full h-full object-cover"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/60 pointer-events-none" />

            {/* Story Top Progress Bar & Header */}
            <div className="relative z-10 space-y-2">
              <div className="w-full h-1 bg-white/40 rounded-full overflow-hidden">
                <div className="w-1/2 h-full bg-white rounded-full" />
              </div>
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full p-[1.5px] bg-gradient-to-tr from-amber-500 via-rose-500 to-fuchsia-600">
                  <div className="w-full h-full rounded-full bg-black overflow-hidden flex items-center justify-center font-bold text-[10px]">
                    {accountAvatar ? (
                      <img src={accountAvatar} alt="" className="w-full h-full object-cover" />
                    ) : (
                      displayUsername.charAt(0).toUpperCase()
                    )}
                  </div>
                </div>
                <span className="text-xs font-semibold drop-shadow">{displayUsername}</span>
                <span className="text-[10px] text-white/70">1h</span>
              </div>
            </div>

            {/* Story Bottom Reply Bar */}
            <div className="relative z-10 flex items-center gap-2">
              <div className="flex-1 px-3 py-1.5 rounded-full border border-white/40 bg-black/30 backdrop-blur-md text-[11px] text-white/70">
                Send message...
              </div>
              <Heart className="w-5 h-5 text-white cursor-pointer" />
              <Send className="w-5 h-5 text-white cursor-pointer" />
            </div>
          </div>
        ) : mediaType === "REEL" ? (
          /* REELS MOCKUP (9:16 vertical) */
          <div className="relative w-[240px] h-[420px] bg-black rounded-3xl border-4 border-slate-800 overflow-hidden shadow-2xl flex flex-col justify-between p-3.5 text-white">
            {showCoverPreview && coverUrl ? (
              <img
                src={coverUrl}
                alt="Reel Cover Preview"
                className="absolute inset-0 w-full h-full object-cover"
              />
            ) : isVideo ? (
              <video
                src={displayMedia}
                className="absolute inset-0 w-full h-full object-cover"
                autoPlay
                loop
                muted
                playsInline
              />
            ) : (
              <img
                src={displayMedia}
                alt="Reel Preview"
                className="absolute inset-0 w-full h-full object-cover"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/80 pointer-events-none" />

            {/* Top Navigation */}
            <div className="relative z-10 flex items-center justify-between text-xs font-bold pt-1">
              <span>Reels</span>
              {coverUrl && (
                <button
                  type="button"
                  onClick={() => setShowCoverPreview((prev) => !prev)}
                  className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border transition-all cursor-pointer ${
                    showCoverPreview
                      ? "bg-rose-500 text-white border-rose-400 shadow-xs"
                      : "bg-black/50 text-white/90 border-white/30 hover:bg-black/70"
                  }`}
                  title="Toggle custom cover preview"
                >
                  {showCoverPreview ? "Showing Cover" : "Preview Cover"}
                </button>
              )}
            </div>

            {/* Right Action Icons */}
            <div className="absolute right-2.5 bottom-12 z-10 flex flex-col items-center gap-3">
              <div className="flex flex-col items-center gap-0.5">
                <Heart className="w-5 h-5 text-white" />
                <span className="text-[9px] font-mono">2.4k</span>
              </div>
              <div className="flex flex-col items-center gap-0.5">
                <MessageCircle className="w-5 h-5 text-white" />
                <span className="text-[9px] font-mono">180</span>
              </div>
              <div className="flex flex-col items-center gap-0.5">
                <Send className="w-5 h-5 text-white" />
                <span className="text-[9px] font-mono">34</span>
              </div>
              <Bookmark className="w-5 h-5 text-white" />
            </div>

            {/* Bottom Caption & Audio */}
            <div className="relative z-10 space-y-1.5 pr-10 pb-1">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-amber-500 to-rose-600 p-[1px]">
                  <div className="w-full h-full rounded-full bg-black flex items-center justify-center text-[9px] font-bold">
                    {displayUsername.charAt(0).toUpperCase()}
                  </div>
                </div>
                <span className="text-xs font-bold truncate">{displayUsername}</span>
              </div>
              <p className="text-[11px] leading-snug line-clamp-2 text-white/90 drop-shadow">
                {formattedCaption}
              </p>
              <div className="flex items-center gap-1 text-[9px] text-white/70">
                <Music className="w-3 h-3" />
                <span className="truncate">{displayUsername} • Original Audio</span>
              </div>
            </div>
          </div>
        ) : (
          /* FEED POST / CAROUSEL MOCKUP (Square 1:1) */
          <div className="w-full max-w-[310px] bg-white border border-slate-200/90 rounded-[22px] overflow-hidden shadow-[0_8px_30px_-6px_rgba(15,23,42,0.1)] text-slate-900 transition-all duration-200">
            {/* Post Header */}
            <div className="flex items-center justify-between p-2.5 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="p-[1.5px] bg-gradient-to-tr from-amber-500 via-rose-500 to-fuchsia-600 rounded-full">
                  <div className="w-6 h-6 rounded-full bg-white flex items-center justify-center font-bold text-[10px] text-slate-900 overflow-hidden">
                    {accountAvatar ? (
                      <img src={accountAvatar} alt="" className="w-full h-full object-cover" />
                    ) : (
                      displayUsername.charAt(0).toUpperCase()
                    )}
                  </div>
                </div>
                <div>
                  <span className="text-xs font-semibold block leading-tight">{displayUsername}</span>
                  <span className="text-[9px] text-slate-400 leading-tight">Instagram</span>
                </div>
              </div>
              <MoreHorizontal className="w-4 h-4 text-slate-400 cursor-pointer" />
            </div>

            {/* Media Canvas with interactive Carousel scrolling */}
            <div className="aspect-square bg-slate-950 relative overflow-hidden group/canvas">
              {isVideo ? (
                <video
                  src={displayMedia}
                  className="w-full h-full object-cover"
                  autoPlay
                  loop
                  muted
                  playsInline
                />
              ) : (
                <img
                  src={displayMedia}
                  alt="Instagram Media"
                  className="w-full h-full object-cover transition-opacity duration-200"
                />
              )}

              {mediaType === "CAROUSEL" && (
                <>
                  <div className="absolute top-2 right-2 bg-black/75 backdrop-blur-xs px-2 py-0.5 rounded-full flex items-center gap-1 text-[10px] text-white font-mono font-bold z-10">
                    <Layers className="w-3 h-3" />
                    <span>
                      {validUrls.length > 0 ? activeSlide + 1 : 1}/{validUrls.length || 2}
                    </span>
                  </div>

                  {/* Left Chevron Button */}
                  {validUrls.length > 1 && activeSlide > 0 && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveSlide((prev) => Math.max(0, prev - 1));
                      }}
                      className="absolute left-2 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-black/60 hover:bg-black/85 text-white flex items-center justify-center shadow-md active:scale-90 transition-all cursor-pointer z-10"
                      aria-label="Previous slide"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                  )}

                  {/* Right Chevron Button */}
                  {validUrls.length > 1 && activeSlide < validUrls.length - 1 && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveSlide((prev) => Math.min(validUrls.length - 1, prev + 1));
                      }}
                      className="absolute right-2 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-black/60 hover:bg-black/85 text-white flex items-center justify-center shadow-md active:scale-90 transition-all cursor-pointer z-10"
                      aria-label="Next slide"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  )}

                  {/* Pagination Dots at Bottom of Carousel */}
                  {validUrls.length > 1 && (
                    <div className="absolute bottom-2.5 inset-x-0 flex items-center justify-center gap-1.5 z-10 pointer-events-auto">
                      {validUrls.map((_, dotIdx) => (
                        <button
                          key={dotIdx}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveSlide(dotIdx);
                          }}
                          className={`rounded-full transition-all cursor-pointer ${dotIdx === activeSlide
                              ? "w-2 h-2 bg-blue-500 shadow-xs"
                              : "w-1.5 h-1.5 bg-white/70 hover:bg-white"
                            }`}
                          aria-label={`Slide ${dotIdx + 1}`}
                        />
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Actions Row */}
            <div className="p-3 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 text-slate-700">
                  <Heart className="w-5 h-5 hover:text-rose-500 cursor-pointer transition-colors" />
                  <MessageCircle className="w-5 h-5 cursor-pointer" />
                  <Send className="w-5 h-5 cursor-pointer" />
                </div>
                <Bookmark className="w-5 h-5 text-slate-700 cursor-pointer" />
              </div>

              {/* Likes */}
              <p className="text-xs font-semibold text-slate-900">
                128 likes
              </p>

              {/* Caption */}
              <div className="text-xs leading-relaxed text-slate-800">
                <span className="font-bold mr-1.5">{displayUsername}</span>
                <span className="line-clamp-3 whitespace-pre-wrap">{formattedCaption}</span>
              </div>

              <span className="text-[10px] text-slate-400 block uppercase tracking-wider font-mono pt-1">
                Scheduled via Instance
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
