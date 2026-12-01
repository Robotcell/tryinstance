"use client";

import { Position, NodeProps } from "@xyflow/react";
import { NodeIcon } from "../node-icons";
import { ConnectionHandle } from "../ConnectionHandle";
import NodeHoverActions from "./NodeHoverActions";
import { Sparkles, Crown, UserX, TrendingDown, Layers } from "lucide-react";

export default function ActionNode({ id, data, selected }: NodeProps) {
  const isCondition = data.type === "ACTION_CONDITION";
  const isScoring = data.type === "ACTION_PROFILE_SCORING";
  const isAiAgent = data.type === "ACTION_AI_AGENT";
  const isDmNode = data.type === "ACTION_SEND_DM" || data.type === "ACTION_REPLY_DM";
  const config = (data.config as any) || {};
  const analytics = data.analytics as any;

  const isCarousel = isDmNode && (config.messageFormat === "carousel" || (Array.isArray(config.carouselCards) && config.carouselCards.length > 0));
  const carouselCardsCount = Array.isArray(config.carouselCards) ? config.carouselCards.length : 0;

  const buttons: Array<{ type: 'reply' | 'link'; title: string; url?: string; enableBranch?: boolean }> = Array.isArray(config.buttons)
    ? config.buttons.filter((b: any) => b && typeof b.title === 'string' && b.title.trim().length > 0)
    : [];

  const branchedButtons = buttons
    .map((btn, originalIdx) => ({ ...btn, originalIdx }))
    .filter((btn) => btn.type !== "link" && Boolean(btn.enableBranch));

  const hasButtons = buttons.length > 0;

  const buttonBadgeClasses = [
    "bg-emerald-50 text-emerald-700 border-emerald-300",
    "bg-violet-50 text-violet-700 border-violet-300",
    "bg-amber-50 text-amber-700 border-amber-300",
    "bg-sky-50 text-sky-700 border-sky-300",
    "bg-rose-50 text-rose-700 border-rose-300",
  ] as const;

  return (
    <div
      className={`group relative flex flex-col justify-center px-5 py-4 rounded-2xl border-2 bg-white shadow-md transition-all duration-200 ${isCondition || isScoring || isAiAgent ? "min-w-[300px]" : "min-w-[270px]"
        } ${selected
          ? isAiAgent
            ? "border-violet-500 ring-2 ring-violet-200 shadow-violet-200/50"
            : "border-blue-500 ring-2 ring-blue-200 shadow-blue-200/50"
          : isAiAgent
            ? "border-violet-200 hover:border-violet-300 hover:shadow-lg"
            : "border-blue-200 hover:border-blue-300 hover:shadow-lg"
        }`}
    >
      <NodeHoverActions nodeId={id} />
      <ConnectionHandle type="target" position={Position.Top} />

      <div className="flex items-center gap-4">
        <div className={`flex items-center justify-center w-12 h-12 rounded-xl shrink-0 ${isAiAgent ? "bg-violet-100 text-violet-600" : "bg-blue-100 text-blue-600"
          }`}>
          <NodeIcon icon={String(data.icon || (isAiAgent ? "sparkles" : "send"))} size={24} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-1">
            <div className="font-semibold text-base text-slate-900 truncate">
              {String(data.label || "")}
            </div>
            {isDmNode && (
              isCarousel ? (
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0 bg-indigo-50 text-indigo-700 border border-indigo-200 flex items-center gap-1">
                  <Layers className="w-2.5 h-2.5" />
                  {carouselCardsCount} {carouselCardsCount === 1 ? 'Card' : 'Cards'}
                </span>
              ) : buttons.length > 0 ? (
                <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full shrink-0 ${
                  config.buttonStyle === 'quick_replies'
                    ? 'bg-blue-50 text-blue-600 border border-blue-200'
                    : 'bg-slate-100 text-slate-600 border border-slate-200'
                }`}>
                  {config.buttonStyle === 'quick_replies' ? `${buttons.length} Pills` : `${buttons.length} Btns`}
                </span>
              ) : null
            )}
          </div>
          {data.description ? (
            <div className="text-sm text-slate-500 truncate mt-0.5">
              {String(data.description)}
            </div>
          ) : isCarousel ? (
            <div className="text-xs text-indigo-600/80 truncate mt-0.5 font-medium">
              Swipeable Carousel • {carouselCardsCount} {carouselCardsCount === 1 ? 'item' : 'items'}
            </div>
          ) : null}
        </div>
      </div>

      {/* Multi-Card Carousel Indicator Pill */}
      {isCarousel && (
        <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between">
          <span className="text-[10px] font-bold text-violet-700 bg-violet-50 border border-violet-200 px-2 py-0.5 rounded-md flex items-center gap-1">
            <Layers className="w-3 h-3 text-violet-600" />
            <span>Interactive Carousel ({carouselCardsCount} {carouselCardsCount === 1 ? 'card' : 'cards'})</span>
          </span>
        </div>
      )}

      {/* Layer 1: Ambient Node Execution Telemetry */}
      {analytics && typeof analytics.executedCount === "number" && (
        <div className="flex items-center justify-between mt-2.5 pt-2 border-t border-slate-100 text-[10px]">
          <span className="font-semibold text-slate-700">
            {analytics.executedCount.toLocaleString()} executed
          </span>
          <div className="flex items-center gap-1.5">
            {analytics.failedCount > 0 && (
              <span className="px-1.5 py-0.5 rounded-md font-bold bg-rose-50 text-rose-600 border border-rose-200">
                {analytics.failedCount} failed
              </span>
            )}
            <span className="px-1.5 py-0.5 rounded-md font-bold bg-blue-50 text-blue-700 border border-blue-200/70">
              {analytics.funnelPercentage}% Funnel
            </span>
            {analytics.stepDropoffRate > 0 && (
              <span className="px-1.5 py-0.5 rounded-md font-bold bg-rose-50 text-rose-600 border border-rose-200 flex items-center gap-0.5">
                <TrendingDown className="w-2.5 h-2.5" />
                <span>{analytics.stepDropoffRate}% drop</span>
              </span>
            )}
          </div>
        </div>
      )}

      {isAiAgent && (
        <div className="mt-3 pt-2.5 border-t border-violet-100 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-violet-700 bg-violet-50 border border-violet-200 px-2 py-0.5 rounded-md flex items-center gap-1">
              <Sparkles className="w-2.5 h-2.5 text-violet-600" />
              <span>Autonomous AI Sales Agent</span>
            </span>
            {config.exitIntent?.enabled && (
              <span className="text-[9px] font-semibold text-rose-600 bg-rose-50 border border-rose-200 px-1.5 py-0.2 rounded-md">
                Auto-Exit Safe
              </span>
            )}
          </div>
        </div>
      )}

      {isScoring ? (
        <>
          <div
            className="pointer-events-none absolute -bottom-5 left-[30%] -translate-x-1/2 text-xs font-semibold text-red-600 whitespace-nowrap select-none flex items-center gap-1"
            aria-hidden
          >
            <span>Unqualified</span>
            {analytics?.branchSplits && (
              <span className="text-[10px] text-red-500 font-bold">
                ({analytics.branchSplits.false?.percentage ?? 0}%)
              </span>
            )}
          </div>
          <ConnectionHandle
            type="source"
            position={Position.Bottom}
            id="unqualified"
            variant="false"
            className="z-10 cursor-crosshair"
            style={{ left: "30%" }}
          />
          <div
            className="pointer-events-none absolute -bottom-5 left-[70%] -translate-x-1/2 text-xs font-semibold text-emerald-600 whitespace-nowrap select-none flex items-center gap-1"
            aria-hidden
          >
            <span>Qualified</span>
            {analytics?.branchSplits && (
              <span className="text-[10px] text-emerald-500 font-bold">
                ({analytics.branchSplits.true?.percentage ?? 0}%)
              </span>
            )}
          </div>
          <ConnectionHandle
            type="source"
            position={Position.Bottom}
            id="qualified"
            variant="true"
            className="z-10 cursor-crosshair"
            style={{ left: "70%" }}
          />
        </>
      ) : isCondition ? (
        <>
          <div
            className="pointer-events-none absolute -bottom-5 left-[30%] -translate-x-1/2 text-xs font-semibold text-red-600 whitespace-nowrap select-none flex items-center gap-1"
            aria-hidden
          >
            <span>False</span>
            {analytics?.branchSplits && (
              <span className="text-[10px] text-red-500 font-bold">
                ({analytics.branchSplits.false?.percentage ?? 0}%)
              </span>
            )}
          </div>
          <ConnectionHandle
            type="source"
            position={Position.Bottom}
            id="false"
            variant="false"
            className="z-10 cursor-crosshair"
            style={{ left: "30%" }}
          />
          <div
            className="pointer-events-none absolute -bottom-5 left-[70%] -translate-x-1/2 text-xs font-semibold text-emerald-600 whitespace-nowrap select-none flex items-center gap-1"
            aria-hidden
          >
            <span>True</span>
            {analytics?.branchSplits && (
              <span className="text-[10px] text-emerald-500 font-bold">
                ({analytics.branchSplits.true?.percentage ?? 0}%)
              </span>
            )}
          </div>
          <ConnectionHandle
            type="source"
            position={Position.Bottom}
            id="true"
            variant="true"
            className="z-10 cursor-crosshair"
            style={{ left: "70%" }}
          />
        </>
      ) : isAiAgent ? (
        <>
          {/* Feature 8: Exit / Unsubscribe Branch Handle */}
          <div
            className="pointer-events-none absolute -bottom-5 left-[20%] -translate-x-1/2 text-[9px] font-bold text-rose-600 whitespace-nowrap select-none flex items-center gap-0.5"
            aria-hidden
          >
            <UserX className="w-2.5 h-2.5 inline" />
            <span>Exit</span>
          </div>
          <ConnectionHandle
            type="source"
            position={Position.Bottom}
            id="exit"
            variant="exit"
            className="z-10 cursor-crosshair"
            style={{ left: "20%" }}
          />

          {/* Feature 8: Default Handoff Handle */}
          <div
            className="pointer-events-none absolute -bottom-5 left-[50%] -translate-x-1/2 text-[9px] font-bold text-violet-600 whitespace-nowrap select-none"
            aria-hidden
          >
            Handoff
          </div>
          <ConnectionHandle
            type="source"
            position={Position.Bottom}
            id="default"
            variant="default"
            className="z-10 cursor-crosshair"
            style={{ left: "50%" }}
          />

          {/* Feature 8: VIP Escalation Branch Handle */}
          <div
            className="pointer-events-none absolute -bottom-5 left-[80%] -translate-x-1/2 text-[9px] font-bold text-amber-600 whitespace-nowrap select-none flex items-center gap-0.5"
            aria-hidden
          >
            <Crown className="w-2.5 h-2.5 inline text-amber-500" />
            <span>VIP</span>
          </div>
          <ConnectionHandle
            type="source"
            position={Position.Bottom}
            id="vip"
            variant="vip"
            className="z-10 cursor-crosshair"
            style={{ left: "80%" }}
          />
        </>
      ) : branchedButtons.length > 0 ? (
        <>
          {/* Bottom Default Continuation Handle */}
          <div
            className="pointer-events-none absolute -bottom-5 left-1/2 -translate-x-1/2 text-[10px] font-semibold text-slate-500 whitespace-nowrap select-none"
            aria-hidden
          >
            Default
          </div>
          <ConnectionHandle
            type="source"
            position={Position.Bottom}
            id="default"
            className="z-10 cursor-crosshair"
          />

          {/* Right-Side Selective Button Branch Handles */}
          {branchedButtons.map((btn, bIdx) => {
            const count = branchedButtons.length;
            const topPercent = count === 1 ? "50%" : `${Math.round(((bIdx + 1) / (count + 1)) * 100)}%`;
            const badgeClass = buttonBadgeClasses[btn.originalIdx % buttonBadgeClasses.length];
            return (
              <div key={btn.originalIdx}>
                <div
                  className="pointer-events-none absolute right-3 -translate-y-1/2 text-[10px] font-semibold flex items-center z-10"
                  style={{ top: topPercent }}
                  aria-hidden
                >
                  <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold border shadow-xs max-w-[85px] truncate ${badgeClass}`}>
                    {btn.title || `Option ${btn.originalIdx + 1}`}
                  </span>
                </div>
                <ConnectionHandle
                  type="source"
                  position={Position.Right}
                  id={`button-${btn.originalIdx}`}
                  variant={`button-${btn.originalIdx % 5}` as any}
                  className="z-10 cursor-crosshair"
                  style={{ top: topPercent }}
                />
              </div>
            );
          })}
        </>
      ) : isDmNode ? (
        <ConnectionHandle
          type="source"
          position={Position.Bottom}
          id="default"
          className="z-10 cursor-crosshair"
        />
      ) : (
        <ConnectionHandle type="source" position={Position.Bottom} className="z-10 cursor-crosshair" />
      )}
    </div>
  );
}

