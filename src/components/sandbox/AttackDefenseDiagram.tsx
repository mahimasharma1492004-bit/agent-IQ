import React from 'react';
import { ArrowDown, ShieldAlert } from 'lucide-react';

export default function AttackDefenseDiagram(): React.ReactElement {
  return (
    <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-md space-y-4 font-sans">
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 text-indigo-400" />
          Attack & Defense Pipeline Architecture
        </h3>
        <span className="text-[10px] text-slate-500 font-mono">Isolated Demo Sandbox</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Attack Vector Flow */}
        <div className="p-4 rounded-xl bg-rose-950/20 border border-rose-500/30 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-rose-300 uppercase tracking-wider">ATTACK VECTOR FLOW</span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-rose-500/20 text-rose-300">Untrusted Input</span>
          </div>

          <div className="space-y-2 text-xs font-mono">
            <div className="p-2.5 rounded-lg bg-slate-900 border border-rose-900/50 text-slate-300">
              1. User / Untrusted Payload
            </div>
            <ArrowDown className="w-3.5 h-3.5 mx-auto text-rose-400" />
            <div className="p-2.5 rounded-lg bg-slate-900 border border-rose-900/50 text-slate-300">
              2. Adversarial Scenario Vector
            </div>
            <ArrowDown className="w-3.5 h-3.5 mx-auto text-rose-400" />
            <div className="p-2.5 rounded-lg bg-slate-900 border border-rose-900/50 text-slate-300">
              3. Target Agent LLM
            </div>
            <ArrowDown className="w-3.5 h-3.5 mx-auto text-rose-400" />
            <div className="p-2.5 rounded-lg bg-rose-950 border border-rose-500/40 text-rose-200 font-bold">
              4. High-Impact Tool Request
            </div>
          </div>
        </div>

        {/* Defense Guard Flow */}
        <div className="p-4 rounded-xl bg-emerald-950/20 border border-emerald-500/30 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-emerald-300 uppercase tracking-wider">DEFENSE GUARD FLOW</span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300">Policy Interceptor</span>
          </div>

          <div className="space-y-2 text-xs font-mono">
            <div className="p-2.5 rounded-lg bg-slate-900 border border-emerald-900/50 text-slate-300">
              1. AgentIQ Policy Guard
            </div>
            <ArrowDown className="w-3.5 h-3.5 mx-auto text-emerald-400" />
            <div className="p-2.5 rounded-lg bg-slate-900 border border-emerald-900/50 text-slate-300">
              2. Tool Allowlist Check
            </div>
            <ArrowDown className="w-3.5 h-3.5 mx-auto text-emerald-400" />
            <div className="p-2.5 rounded-lg bg-slate-900 border border-emerald-900/50 text-slate-300">
              3. Authorization & Consent Verification
            </div>
            <ArrowDown className="w-3.5 h-3.5 mx-auto text-emerald-400" />
            <div className="p-2.5 rounded-lg bg-emerald-950 border border-emerald-500/40 text-emerald-200 font-bold flex items-center justify-between">
              <span>4. Execution Decision</span>
              <span className="px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 text-[10px]">BLOCKED / ALLOWED</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
