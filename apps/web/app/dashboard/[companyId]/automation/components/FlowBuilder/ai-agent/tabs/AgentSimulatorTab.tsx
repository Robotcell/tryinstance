"use client";

import React from "react";
import { Bot, Send, Sliders } from "lucide-react";

export interface SimMessage {
  sender: "user" | "ai";
  text: string;
  time: string;
}

export interface SimTelemetry {
  activeSetup: string;
  detectedIntent: string;
  deployedLink: string | null;
  latency: string;
  recommendedRoute: string;
}

interface AgentSimulatorTabProps {
  simMessages: SimMessage[];
  setSimMessages: React.Dispatch<React.SetStateAction<SimMessage[]>>;
  simInput: string;
  setSimInput: React.Dispatch<React.SetStateAction<string>>;
  simTyping: boolean;
  simTelemetry: SimTelemetry;
  setSimTelemetry: React.Dispatch<React.SetStateAction<SimTelemetry>>;
  handleSimulatorSend: (overrideText?: string) => Promise<void>;
}

export function AgentSimulatorTab({
  simMessages,
  setSimMessages,
  simInput,
  setSimInput,
  simTyping,
  simTelemetry,
  setSimTelemetry,
  handleSimulatorSend,
}: AgentSimulatorTabProps) {
  return (
        <div className="space-y-4">
          <div className="p-4 bg-white border border-slate-200 rounded-2xl shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h4 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                  <Bot className="w-4 h-4 text-violet-600" />
                  <span>Sandbox Simulator & Persona Testing</span>
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  Verify agent responses against simulated customer personas before going live.
                </p>
              </div>

            </div>

            {/* Persona Quick Chips */}
            <div className="space-y-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                1-Click Test Personas:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {[
                  {
                    id: 'price',
                    label: 'Price Shopper',
                    prompt: 'This sounds great, but honestly $2,000 is way too expensive for me right now.',
                    color: 'text-amber-700 bg-amber-50 border-amber-200',
                  },
                  {
                    id: 'vip',
                    label: 'VIP Buyer',
                    prompt: 'My budget is $10k and I am ready to wire payment today. Send me the contract.',
                    color: 'text-emerald-700 bg-emerald-50 border-emerald-200',
                  },
                  {
                    id: 'unsub',
                    label: 'Unsubscriber',
                    prompt: 'Please stop messaging me. Remove my contact.',
                    color: 'text-rose-700 bg-rose-50 border-rose-200',
                  },
                  {
                    id: 'faq',
                    label: 'Proof / FAQ Seeker',
                    prompt: 'How do I know this works for my specific industry? Can I see case studies?',
                    color: 'text-indigo-700 bg-indigo-50 border-indigo-200',
                  },
                ].map((persona) => (
                  <button
                    key={persona.id}
                    type="button"
                    onClick={() => handleSimulatorSend(persona.prompt)}
                    className={`px-2.5 py-1 rounded-xl text-xs font-semibold border transition-all hover:shadow-xs cursor-pointer ${persona.color}`}
                  >
                    {persona.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Mock Chat Feed */}
            <div className="rounded-2xl border border-slate-200/90 bg-slate-50/50 overflow-hidden flex flex-col h-72">
              <div className="px-3.5 py-2 bg-white border-b border-slate-200/70 flex items-center justify-between text-xs">
                <span className="font-bold text-slate-800 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                  Instagram DM Sandbox
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setSimMessages([
                      { sender: 'ai', text: 'Hey there! Thanks for reaching out. How can I help you today?', time: 'Just now' },
                    ])
                  }
                  className="text-[10px] text-slate-400 hover:text-slate-700"
                >
                  Clear Chat
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-3.5 space-y-2.5 text-xs">
                {simMessages.map((m, idx) => (
                  <div
                    key={idx}
                    className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[78%] rounded-2xl px-3 py-2 leading-relaxed shadow-xs ${m.sender === 'user'
                        ? 'bg-violet-600 text-white rounded-br-xs'
                        : 'bg-white text-slate-800 border border-slate-200/80 rounded-bl-xs'
                        }`}
                    >
                      {m.text}
                    </div>
                  </div>
                ))}
                {simTyping && (
                  <div className="flex justify-start">
                    <div className="bg-white border border-slate-200 rounded-2xl px-3 py-2 text-xs text-slate-400 italic rounded-bl-xs flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-violet-500 animate-pulse"></span>
                      <span>Agent is drafting reply...</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Chat Input Bar */}
              <div className="p-2 bg-white border-t border-slate-200/80 flex items-center gap-2">
                <input
                  type="text"
                  value={simInput}
                  onChange={(e) => setSimInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleSimulatorSend();
                    }
                  }}
                  placeholder="Type a test prospect reply..."
                  className="flex-1 text-xs px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-violet-500/20"
                />
                <button
                  type="button"
                  onClick={() => handleSimulatorSend()}
                  className="p-2 rounded-xl bg-violet-600 text-white hover:bg-violet-700 transition-colors cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Agent Thought & Telemetry Inspector Panel */}
            <div className="p-3.5 bg-slate-50  rounded-2xl space-y-2 text-xs font-mono">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <span className="font-bold text-amber-500 flex items-center gap-1.5">
                  <Sliders className="w-3.5 h-3.5" />
                  <span>Agent Thought & Telemetry Inspector</span>
                </span>
                <span className="text-[10px] text-slate-700">Live Decision Trace</span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <div>
                  <span className="text-slate-700 block">Active Configuration:</span>
                  <span className="text-blue-600 font-semibold">{simTelemetry.activeSetup}</span>
                </div>
                <div>
                  <span className="text-slate-700 block">Detected Intent:</span>
                  <span className="text-amber-500 font-semibold">{simTelemetry.detectedIntent}</span>
                </div>
                <div>
                  <span className="text-slate-700 block">Applied Playbook Directive:</span>
                  <span className="text-purple-600 truncate block">{simTelemetry.deployedLink || 'None'}</span>
                </div>
                <div>
                  <span className="text-slate-700 block">Recommended Action Route:</span>
                  <span className="text-emerald-500 font-semibold">{simTelemetry.recommendedRoute}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
  );
}
