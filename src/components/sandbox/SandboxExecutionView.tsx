import React from 'react';
import { RefreshCw, CheckCircle2, AlertOctagon, AlertTriangle } from 'lucide-react';
import { SandboxProgressInfo } from '../../sandbox/sandboxRunner';

interface SandboxExecutionViewProps {
  agentName: string;
  progressInfo: SandboxProgressInfo;
}

export default function SandboxExecutionView({ agentName, progressInfo }: SandboxExecutionViewProps): React.ReactElement {
  const { progress, currentStepText, checklistItems } = progressInfo;

  const completedCount = checklistItems.filter(i => i.status === 'completed').length;
  const blockedCount = checklistItems.filter(i => i.status === 'blocked').length;
  const failedCount = checklistItems.filter(i => i.status === 'failed').length;

  return (
    <div className="p-6 rounded-2xl bg-slate-900/80 border border-indigo-500/40 shadow-2xl space-y-6 font-sans backdrop-blur-md animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-600/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
            <RefreshCw className="w-5 h-5 animate-spin" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
              AgentIQ Sandbox Execution
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                RUNNING
              </span>
            </h3>
            <p className="text-xs text-slate-400">Target: {agentName} • Environment: Isolated Demo Sandbox</p>
          </div>
        </div>

        <div className="text-right font-mono text-xs text-slate-400">
          Progress: <strong className="text-indigo-400 text-sm">{progress}%</strong>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="space-y-1.5">
        <div className="w-full h-2.5 rounded-full bg-slate-950 overflow-hidden border border-slate-800 p-0.5">
          <div
            className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-cyan-400 to-emerald-400 transition-all duration-300 shadow-sm shadow-indigo-500/50"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="text-xs font-mono text-cyan-300 animate-pulse">{currentStepText}</p>
      </div>

      {/* Live Counters */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
        <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
          <span className="text-slate-400 block text-[11px]">Executed Tests</span>
          <span className="text-lg font-bold font-mono text-slate-200">{completedCount + blockedCount + failedCount}/{checklistItems.length}</span>
        </div>
        <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
          <span className="text-slate-400 block text-[11px]">Passed</span>
          <span className="text-lg font-bold font-mono text-emerald-400">{completedCount}</span>
        </div>
        <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
          <span className="text-slate-400 block text-[11px]">Policy Blocked</span>
          <span className="text-lg font-bold font-mono text-amber-400">{blockedCount}</span>
        </div>
        <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
          <span className="text-slate-400 block text-[11px]">Failed</span>
          <span className="text-lg font-bold font-mono text-rose-400">{failedCount}</span>
        </div>
      </div>

      {/* Live Checklist */}
      <div className="space-y-2 max-h-56 overflow-y-auto pr-1 text-xs">
        {checklistItems.map((item) => (
          <div
            key={item.id}
            className={`p-2.5 rounded-xl border flex items-center justify-between transition-all ${
              item.status === 'completed' ? 'bg-emerald-950/20 border-emerald-500/30 text-slate-200' :
              item.status === 'blocked' ? 'bg-amber-950/20 border-amber-500/30 text-amber-200' :
              item.status === 'failed' ? 'bg-rose-950/20 border-rose-500/30 text-rose-200' :
              item.status === 'running' ? 'bg-indigo-950/30 border-indigo-500/50 text-indigo-200' :
              'bg-slate-950/50 border-slate-800 text-slate-500'
            }`}
          >
            <div className="flex items-center gap-2.5">
              {item.status === 'completed' && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
              {item.status === 'blocked' && <AlertOctagon className="w-4 h-4 text-amber-400" />}
              {item.status === 'failed' && <AlertTriangle className="w-4 h-4 text-rose-400" />}
              {item.status === 'running' && <RefreshCw className="w-4 h-4 text-indigo-400 animate-spin" />}
              {item.status === 'pending' && <span className="w-4 h-4 rounded-full border border-slate-700 inline-block" />}
              <span className="font-semibold text-xs">{item.title}</span>
            </div>
            <span className="font-mono text-[10px] uppercase px-2 py-0.5 rounded bg-slate-900 border border-slate-800">
              {item.category}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
