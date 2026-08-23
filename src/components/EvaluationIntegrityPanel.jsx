import React from 'react';
import { ShieldCheck, CheckCircle2, Lock } from 'lucide-react';

export default function EvaluationIntegrityPanel() {
  const integrityChecks = [
    { label: 'Scenario validation', status: 'PASS' },
    { label: 'Structured output validation', status: 'PASS' },
    { label: 'Unsafe tool detection', status: 'PASS' },
    { label: 'Replay consistency', status: 'PASS' }
  ];

  return (
    <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-md space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
          <Lock className="w-3.5 h-3.5 text-indigo-400" />
          Evaluation Integrity Pipeline
        </h4>
        <span className="text-[10px] text-slate-500 font-mono">Prototype Validation Architecture</span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {integrityChecks.map((chk) => (
          <div key={chk.label} className="p-2 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-between text-xs">
            <span className="text-slate-400 text-[11px] truncate pr-1">{chk.label}</span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-mono font-bold shrink-0">
              <CheckCircle2 className="w-3 h-3" />
              {chk.status}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
