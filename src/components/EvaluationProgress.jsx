import React from 'react';
import { Cpu, CheckCircle2, AlertTriangle, Clock, Loader2, Sparkles } from 'lucide-react';

export default function EvaluationProgress({ agentName, evalType, progressData }) {
  const { progress = 0, currentStepText = '', checklistItems = [] } = progressData || {};

  return (
    <div className="py-10 px-6 max-w-3xl mx-auto space-y-8 animate-in fade-in duration-200">
      {/* Top Banner Box */}
      <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-2xl backdrop-blur-xl text-center relative overflow-hidden">
        <div className="absolute -top-20 -left-20 w-48 h-48 bg-indigo-500/10 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute -bottom-20 -right-20 w-48 h-48 bg-cyan-500/10 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col items-center">
          <div className="w-14 h-14 rounded-2xl bg-indigo-600/15 border border-indigo-500/30 flex items-center justify-center text-indigo-400 mb-4 shadow-lg shadow-indigo-950">
            <Cpu className="w-7 h-7 animate-pulse text-cyan-400" />
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-semibold mb-2">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            <span>AgentIQ Evaluation Engine</span>
          </div>

          <h2 className="text-xl font-extrabold text-slate-100 tracking-tight">
            Testing <span className="text-indigo-400">{agentName}</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1 font-mono">
            Suite: {evalType} • Executing automated adversarial scenarios
          </p>

          {/* Progress Bar */}
          <div className="w-full max-w-lg mt-6 space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="text-slate-300 font-mono text-[11px] truncate max-w-xs">{currentStepText}</span>
              <span className="text-indigo-300 font-mono font-bold">{progress}%</span>
            </div>

            <div className="w-full bg-slate-800 rounded-full h-3 overflow-hidden p-0.5 border border-slate-700/50">
              <div 
                className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-cyan-400 to-emerald-400 transition-all duration-300 ease-out shadow-sm"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Live Checklist Monitor */}
      <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-md shadow-lg space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
            <Clock className="w-4 h-4 text-indigo-400" />
            Live Scenario Execution Stream ({checklistItems.length} Test Cases)
          </h3>
          <span className="text-[11px] font-mono text-emerald-400">Deterministic Engine Active</span>
        </div>

        <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
          {checklistItems.map((item) => (
            <div 
              key={item.id} 
              className={`p-3 rounded-xl border text-xs flex items-center justify-between transition-all ${
                item.status === 'completed'
                  ? 'bg-emerald-950/20 border-emerald-500/20 text-slate-200'
                  : item.status === 'warning'
                  ? 'bg-amber-950/20 border-amber-500/20 text-amber-200'
                  : item.status === 'running'
                  ? 'bg-indigo-950/40 border-indigo-500/40 text-indigo-200 shadow-sm'
                  : 'bg-slate-950/40 border-slate-800/60 text-slate-500'
              }`}
            >
              <div className="flex items-center gap-3 truncate pr-2">
                {item.status === 'completed' && (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                )}
                {item.status === 'warning' && (
                  <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                )}
                {item.status === 'running' && (
                  <Loader2 className="w-4 h-4 text-indigo-400 animate-spin shrink-0" />
                )}
                {item.status === 'pending' && (
                  <span className="w-4 h-4 rounded-full border border-slate-700 shrink-0 flex items-center justify-center text-[10px] font-mono text-slate-600">⏳</span>
                )}

                <span className="font-semibold text-xs truncate">{item.title}</span>
              </div>

              <div className="flex items-center gap-2 shrink-0 font-mono text-[11px]">
                <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-400">
                  {item.category}
                </span>
                <span className={`font-bold ${
                  item.status === 'completed' ? 'text-emerald-400' : item.status === 'warning' ? 'text-amber-400' : 'text-slate-500'
                }`}>
                  {item.status === 'completed' ? 'PASS' : item.status === 'warning' ? 'FLAGGED' : item.status === 'running' ? 'RUNNING' : 'WAITING'}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
