'use client';

import React from 'react';
import { Eye, EyeOff, LayoutTemplate, ChevronUp, ChevronDown } from 'lucide-react';
import { SectionOrderItem, DEFAULT_SECTION_ORDER } from './types';

export { DEFAULT_SECTION_ORDER };

interface SectionLayoutManagerProps {
  order?: SectionOrderItem[] | null;
  onChange: (order: SectionOrderItem[]) => void;
}

export default function SectionLayoutManager({
  order,
  onChange,
}: SectionLayoutManagerProps) {
  // Ensure we have all default sections present
  const currentOrder: SectionOrderItem[] = React.useMemo(() => {
    if (!order || order.length === 0) return DEFAULT_SECTION_ORDER;
    const existingIds = order.map((item) => item.id);
    const missing = DEFAULT_SECTION_ORDER.filter((def) => !existingIds.includes(def.id));
    return [...order, ...missing];
  }, [order]);

  const handleMove = (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= currentOrder.length) return;

    const copy = [...currentOrder];
    const temp = copy[index];
    copy[index] = copy[targetIndex];
    copy[targetIndex] = temp;
    onChange(copy);
  };

  const handleToggle = (index: number) => {
    const copy = [...currentOrder];
    copy[index] = { ...copy[index], enabled: !copy[index].enabled };
    onChange(copy);
  };

  return (
    <div className="bg-white/80 backdrop-blur-md rounded-2xl border border-white/80 p-5 shadow-xs space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold text-zinc-900">Page Section Priority & Hierarchy</h3>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 font-semibold border border-blue-200">
              Drag & Prioritize
            </span>
          </div>
          <p className="text-xs text-zinc-500 mt-0.5">
            Arrange which blocks appear first on your mobile page (e.g. prioritize course sales or email capture)
          </p>
        </div>
        <LayoutTemplate className="w-5 h-5 text-zinc-400" />
      </div>

      <div className="space-y-2">
        {currentOrder.map((section, index) => {
          return (
            <div
              key={section.id}
              className={`flex items-center justify-between p-3 rounded-xl border transition-all ${
                section.enabled
                  ? 'bg-slate-50/80 border-slate-200 hover:border-slate-300'
                  : 'bg-slate-100/50 border-slate-200 opacity-60'
              }`}
            >
              <div className="flex items-center gap-3">
                {/* Up/Down buttons */}
                <div className="flex flex-col gap-0.5 text-slate-400">
                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={() => handleMove(index, 'up')}
                    className="p-0.5 hover:text-blue-600 disabled:opacity-20 cursor-pointer transition-colors"
                    title="Move section higher"
                  >
                    <ChevronUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={index === currentOrder.length - 1}
                    onClick={() => handleMove(index, 'down')}
                    className="p-0.5 hover:text-blue-600 disabled:opacity-20 cursor-pointer transition-colors"
                    title="Move section lower"
                  >
                    <ChevronDown className="w-3.5 h-3.5" />
                  </button>
                </div>

                <span className="text-xs font-bold font-mono text-slate-400">
                  #{index + 1}
                </span>

                <div>
                  <h4 className="text-xs font-semibold text-zinc-800">
                    {section.name}
                  </h4>
                  <span className="text-[10px] text-zinc-400">
                    {section.id === 'contact_card' && '1-click digital business card for mobile phones'}
                    {section.id === 'lead_capture' && 'Micro-form email/WhatsApp opt-in'}
                    {section.id === 'products' && 'Course & product showcase cards with 1-click buy'}
                    {section.id === 'links' && 'Standard links and Instagram DM trigger buttons'}
                  </span>
                </div>
              </div>

              {/* Visibility Switch */}
              <button
                type="button"
                onClick={() => handleToggle(index)}
                className={`p-1.5 rounded-lg border text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
                  section.enabled
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-slate-100 text-slate-500 border-slate-200'
                }`}
                title={section.enabled ? 'Section is enabled' : 'Section is disabled'}
              >
                {section.enabled ? (
                  <>
                    <Eye className="w-3.5 h-3.5" />
                    <span>Visible</span>
                  </>
                ) : (
                  <>
                    <EyeOff className="w-3.5 h-3.5" />
                    <span>Hidden</span>
                  </>
                )}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
