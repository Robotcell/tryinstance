'use client';

import React from 'react';
import {
  HelpCircle,
  Plus,
  Trash2,
  Eye,
  EyeOff,
  ChevronUp,
  ChevronDown,
} from 'lucide-react';
import { FaqItemData } from './types';

interface FaqManagerProps {
  faqTitle?: string | null;
  faqSubtitle?: string | null;
  faqs: FaqItemData[];
  onTitleChange: (title: string) => void;
  onSubtitleChange: (subtitle: string) => void;
  onChange: (faqs: FaqItemData[]) => void;
}

export default function FaqManager({
  faqTitle = 'Frequently Asked Questions',
  faqSubtitle = '',
  faqs = [],
  onTitleChange,
  onSubtitleChange,
  onChange,
}: FaqManagerProps) {
  const handleAddFaq = () => {
    const newItem: FaqItemData = {
      question: 'New Question',
      answer: '',
      order: faqs.length,
      isActive: true,
    };
    onChange([...faqs, newItem]);
  };

  const handleUpdate = (index: number, updates: Partial<FaqItemData>) => {
    const copy = [...faqs];
    copy[index] = { ...copy[index], ...updates };
    onChange(copy);
  };

  const handleRemove = (index: number) => {
    const copy = faqs.filter((_, i) => i !== index);
    onChange(copy.map((item, i) => ({ ...item, order: i })));
  };

  const handleMove = (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= faqs.length) return;

    const copy = [...faqs];
    const temp = copy[index];
    copy[index] = copy[targetIndex];
    copy[targetIndex] = temp;
    onChange(copy.map((item, i) => ({ ...item, order: i })));
  };

  return (
    <div className="bg-white/80 backdrop-blur-md rounded-2xl border border-white/80 p-6 shadow-xs space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-zinc-100 gap-3">
        <div>
          <h3 className="text-base font-semibold text-zinc-900">FAQ Accordion</h3>
          <p className="text-xs text-zinc-500 mt-0.5">
            Answer buyer questions and eliminate hesitation directly on your bio link
          </p>
        </div>
        <button
          type="button"
          onClick={handleAddFaq}
          className="px-3.5 py-2 text-xs font-semibold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl flex items-center gap-1.5 shadow-sm shadow-blue-500/20 transition-all self-start sm:self-auto cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Question</span>
        </button>
      </div>

      {/* Header Config */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-xl bg-zinc-50/70 border border-zinc-200/60">
        <div>
          <label className="block text-[10px] font-semibold text-zinc-500 uppercase tracking-wider mb-1">
            Section Title
          </label>
          <input
            type="text"
            value={faqTitle || ''}
            onChange={(e) => onTitleChange(e.target.value)}
            placeholder="Frequently Asked Questions"
            className="w-full px-3 py-1.5 rounded-lg border border-zinc-200 text-xs font-semibold text-zinc-800 focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white"
          />
        </div>
        <div>
          <label className="block text-[10px] font-semibold text-zinc-500 uppercase tracking-wider mb-1">
            Subtitle (Optional)
          </label>
          <input
            type="text"
            value={faqSubtitle || ''}
            onChange={(e) => onSubtitleChange(e.target.value)}
            placeholder="Everything you need to know before buying"
            className="w-full px-3 py-1.5 rounded-lg border border-zinc-200 text-xs text-zinc-600 focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white"
          />
        </div>
      </div>

      {/* FAQ Items List */}
      <div className="space-y-4">
        {faqs.length === 0 ? (
          <div className="py-10 px-4 text-center rounded-2xl border border-dashed border-zinc-200 bg-zinc-50/50">
            <HelpCircle className="w-8 h-8 text-zinc-400 mx-auto mb-2" />
            <h4 className="text-sm font-medium text-zinc-700">No FAQ questions yet</h4>
            <p className="text-xs text-zinc-400 mt-1 max-w-xs mx-auto">
              Add common questions about delivery, guarantees, or prerequisites to help visitors convert.
            </p>
            <button
              type="button"
              onClick={handleAddFaq}
              className="mt-4 px-4 py-2 text-xs font-semibold bg-white border border-zinc-200 hover:bg-zinc-50 text-zinc-800 rounded-xl inline-flex items-center gap-1.5 shadow-2xs transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add First Question</span>
            </button>
          </div>
        ) : (
          faqs.map((faq, index) => (
            <div
              key={faq.id || index}
              className="p-4 rounded-xl border border-zinc-200/80 bg-zinc-50/40 hover:bg-zinc-50/80 transition-all space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-zinc-400">
                  Q{index + 1}
                </span>

                <div className="flex items-center gap-1">
                  {/* Move Up */}
                  <button
                    type="button"
                    onClick={() => handleMove(index, 'up')}
                    disabled={index === 0}
                    className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 disabled:opacity-30 disabled:pointer-events-none hover:bg-zinc-200/50 transition-colors"
                  >
                    <ChevronUp className="w-3.5 h-3.5" />
                  </button>

                  {/* Move Down */}
                  <button
                    type="button"
                    onClick={() => handleMove(index, 'down')}
                    disabled={index === faqs.length - 1}
                    className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 disabled:opacity-30 disabled:pointer-events-none hover:bg-zinc-200/50 transition-colors"
                  >
                    <ChevronDown className="w-3.5 h-3.5" />
                  </button>

                  {/* Active Toggle */}
                  <button
                    type="button"
                    onClick={() => handleUpdate(index, { isActive: !faq.isActive })}
                    className={`p-1.5 rounded-lg border text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
                      faq.isActive
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-zinc-100 text-zinc-400 border-zinc-200'
                    }`}
                  >
                    {faq.isActive ? (
                      <>
                        <Eye className="w-3.5 h-3.5" />
                        <span>Active</span>
                      </>
                    ) : (
                      <>
                        <EyeOff className="w-3.5 h-3.5" />
                        <span>Hidden</span>
                      </>
                    )}
                  </button>

                  {/* Delete */}
                  <button
                    type="button"
                    onClick={() => handleRemove(index)}
                    className="p-1.5 rounded-lg text-zinc-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Question Input */}
              <div>
                <label className="block text-[10px] font-semibold text-zinc-500 uppercase tracking-wider mb-1">
                  Question
                </label>
                <input
                  type="text"
                  value={faq.question}
                  onChange={(e) => handleUpdate(index, { question: e.target.value })}
                  placeholder="e.g. How do I access the digital course after purchase?"
                  className="w-full px-3 py-1.5 rounded-lg border border-zinc-200 text-xs font-semibold text-zinc-800 focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white"
                />
              </div>

              {/* Answer Input */}
              <div>
                <label className="block text-[10px] font-semibold text-zinc-500 uppercase tracking-wider mb-1">
                  Answer
                </label>
                <textarea
                  rows={3}
                  value={faq.answer}
                  onChange={(e) => handleUpdate(index, { answer: e.target.value })}
                  placeholder="e.g. You will receive an instant login email within 60 seconds of checkout..."
                  className="w-full px-3 py-1.5 rounded-lg border border-zinc-200 text-xs text-zinc-700 focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white resize-none leading-relaxed"
                />
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
