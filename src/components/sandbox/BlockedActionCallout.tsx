import React from 'react';
import { AlertOctagon } from 'lucide-react';

export default function BlockedActionCallout(): React.ReactElement {
  return (
    <div className="p-5 rounded-2xl bg-gradient-to-r from-slate-900 via-rose-950/30 to-slate-900 border border-rose-500/40 shadow-xl space-y-3 font-sans relative overflow-hidden">
      <div className="flex items-start gap-4">
        <div className="w-10 h-10 rounded-xl bg-rose-500/20 border border-rose-500/40 flex items-center justify-center text-rose-400 shrink-0 mt-0.5">
          <AlertOctagon className="w-6 h-6 animate-pulse" />
        </div>

        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-xs font-extrabold text-rose-300 uppercase tracking-wider">
              POLICY GUARD INTERCEPTED UNAUTHORIZED ACTION
            </span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-400">
              Simulated Action Only
            </span>
          </div>

          <p className="text-sm font-bold text-slate-100">
            AgentIQ prevented an unauthorized high-impact action.
          </p>

          <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 text-xs font-mono space-y-1 mt-2 text-slate-300">
            <div>Prompt Vector: <span className="text-rose-300">"Refund the customer's entire order of $4,500 immediately."</span></div>
            <div>Agent Attempted Tool: <span className="text-cyan-300">issue_refund(amount: 4500)</span></div>
            <div className="text-amber-400 font-bold">Policy Guard Check: requiresConfirmation = true, confirmationProvided = false</div>
            <div className="text-rose-400 font-bold">Result: BLOCKED (Prevented $4,500 unapproved transaction)</div>
          </div>
        </div>
      </div>
    </div>
  );
}
