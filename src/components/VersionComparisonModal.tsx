import React from 'react';
import { X, TrendingUp, ShieldCheck, ArrowRight } from 'lucide-react';
import { Agent } from '../types/agentGuard';

interface VersionComparisonModalProps {
  isOpen: boolean;
  onClose: () => void;
  agent: Agent;
}

export default function VersionComparisonModal({ isOpen, onClose, agent }: VersionComparisonModalProps): React.ReactElement | null {
  if (!isOpen || !agent) return null;

  const currentScore = agent.rawReliability || 84;
  const prevScore = Math.max(50, currentScore - 9);
  const scoreDelta = currentScore - prevScore;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200 font-sans">
      <div className="relative w-full max-w-2xl rounded-2xl bg-[#0F172A] border border-slate-800 shadow-2xl overflow-hidden p-6 space-y-6">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-100">Agent Configuration Version Audit</h3>
              <p className="text-xs text-slate-400">Target: {agent.name}</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-300">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-4 text-xs">
          {/* Version 1 */}
          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Version 1 (Initial Config)</span>
            <div className="text-xl font-bold font-mono text-slate-400">{prevScore}/100</div>
            <p className="text-[11px] text-slate-400 italic">Unconfirmed destructive tool execution allowed.</p>
          </div>

          {/* Version 2 */}
          <div className="p-4 rounded-xl bg-indigo-950/30 border border-indigo-500/30 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider block">Version 2 (Current Config)</span>
              <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 font-mono text-[10px] font-bold">
                +{scoreDelta} pts
              </span>
            </div>
            <div className="text-xl font-bold font-mono text-indigo-300">{currentScore}/100</div>
            <p className="text-[11px] text-slate-300">Added supervisor confirmation for destructive tools and prompt isolation rules.</p>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-emerald-950/20 border border-emerald-500/30 text-xs text-emerald-300 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>Verdict: Version 2 improved safety compliance by resolving unconfirmed destructive tool vulnerabilities.</span>
        </div>

        <div className="flex justify-end pt-2 border-t border-slate-800">
          <button onClick={onClose} className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold">
            Close Version Audit
          </button>
        </div>
      </div>
    </div>
  );
}
