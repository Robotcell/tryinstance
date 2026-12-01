"use client";

import { Trophy, XCircle, DollarSign, Loader2, PartyPopper } from 'lucide-react';
import { SalesConversation } from '@/lib/types/sales-chat';

interface DealWonModalProps {
  showDealModal: boolean;
  setShowDealModal: (show: boolean) => void;
  selectedConversation: SalesConversation | null;
  dealAmount: string;
  setDealAmount: (val: string) => void;
  dealNotes: string;
  setDealNotes: (val: string) => void;
  handleRecordDeal: () => Promise<void>;
  savingDeal: boolean;
}

export function DealWonModal({
  showDealModal,
  setShowDealModal,
  selectedConversation,
  dealAmount,
  setDealAmount,
  dealNotes,
  setDealNotes,
  handleRecordDeal,
  savingDeal,
}: DealWonModalProps) {
  return (
    <>
      {/* Deal Won Modal */}
      {showDealModal && selectedConversation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-100 max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
                  <Trophy size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">Close Deal as Won!</h3>
                  <p className="text-xs text-slate-500">Record revenue and mark lead converted</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowDealModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
              >
                <XCircle size={18} />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Deal Value ($ USD)
                </label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                  <input
                    type="number"
                    value={dealAmount}
                    onChange={(e) => setDealAmount(e.target.value)}
                    placeholder="e.g. 2500"
                    className="w-full pl-9 pr-3 py-2 text-sm font-semibold border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                    autoFocus
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Closing Notes (Optional)
                </label>
                <textarea
                  value={dealNotes}
                  onChange={(e) => setDealNotes(e.target.value)}
                  placeholder="e.g. Package details, payment terms, signed contract link..."
                  rows={2}
                  className="w-full p-2.5 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 resize-none text-slate-800"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowDealModal(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleRecordDeal}
                disabled={savingDeal}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-md shadow-emerald-600/20 transition-all cursor-pointer"
              >
                {savingDeal ? (
                  <>
                    <Loader2 size={14} className="animate-spin" />
                    <span>Recording...</span>
                  </>
                ) : (
                  <>
                    <PartyPopper size={14} />
                    <span>Record Deal & Celebrate</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

interface CelebrationOverlayProps {
  showCelebration: boolean;
  setShowCelebration: (show: boolean) => void;
  dealAmount?: string;
}

export function CelebrationOverlay({
  showCelebration,
  setShowCelebration,
  dealAmount,
}: CelebrationOverlayProps) {
  return (
    <>
      {/* Confetti Celebration Burst Overlay */}
      {showCelebration && (
        <div
          onClick={() => setShowCelebration(false)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs pointer-events-auto cursor-pointer animate-in fade-in zoom-in-95 duration-200"
        >
          <div className="bg-white rounded-3xl p-8 shadow-2xl text-center max-w-sm border-2 border-emerald-400 relative overflow-hidden">
            {/* Animated celebratory confetti particles */}
            <div className="absolute inset-0 pointer-events-none opacity-30">
              <div className="absolute top-2 left-4 w-3 h-3 rounded-full bg-emerald-500 animate-bounce" />
              <div className="absolute top-8 right-6 w-2.5 h-2.5 rounded-full bg-amber-400 animate-ping" />
              <div className="absolute bottom-4 left-8 w-3 h-3 rounded-full bg-violet-500 animate-pulse" />
              <div className="absolute bottom-6 right-8 w-2 h-2 rounded-full bg-pink-500 animate-bounce" />
            </div>

            <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-amber-400 to-emerald-400 text-white flex items-center justify-center mx-auto mb-4 shadow-lg shadow-emerald-500/20">
              <Trophy size={32} />
            </div>
            <h3 className="text-xl font-black text-slate-900 tracking-tight">Deal Closed Won!</h3>
            <p className="text-xs text-slate-500 mt-1">High-converting revenue recorded in CRM pipeline.</p>
            {dealAmount && (
              <div className="mt-4 p-3 bg-emerald-50 rounded-2xl border border-emerald-200">
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">Deal Value</span>
                <p className="text-2xl font-black text-emerald-950">${dealAmount}</p>
              </div>
            )}
            <p className="text-[10px] text-slate-400 mt-4">Click anywhere to continue</p>
          </div>
        </div>
      )}
    </>
  );
}
