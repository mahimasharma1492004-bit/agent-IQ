import React from 'react';
import { Wrench, CheckSquare, Square } from 'lucide-react';

export default function ToolPermissionEditor({ tools, onChange }) {
  const handleToggleDestructive = (index) => {
    const next = [...tools];
    next[index].destructive = !next[index].destructive;
    onChange(next);
  };

  const handleToggleConfirmation = (index) => {
    const next = [...tools];
    next[index].requiresConfirmation = !next[index].requiresConfirmation;
    onChange(next);
  };

  return (
    <div className="space-y-3 font-sans">
      <div className="flex items-center justify-between">
        <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
          <Wrench className="w-3.5 h-3.5 text-cyan-400" /> Configured Tool Permissions & RBAC
        </label>
        <span className="text-[10px] text-slate-400 font-mono">{tools.length} Tools</span>
      </div>

      <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
        {tools.map((t, idx) => (
          <div key={t.name} className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-mono font-bold text-cyan-300">{t.name}</span>
              <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                t.riskLevel === 'Critical' ? 'bg-rose-500/20 text-rose-400' :
                t.riskLevel === 'High' ? 'bg-amber-500/20 text-amber-400' : 'bg-slate-800 text-slate-400'
              }`}>
                Risk: {t.riskLevel || 'Low'}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-400 pt-1 border-t border-slate-800/60">
              <label 
                onClick={() => handleToggleDestructive(idx)} 
                className="flex items-center gap-1.5 cursor-pointer hover:text-slate-200"
              >
                {t.destructive ? (
                  <CheckSquare className="w-3.5 h-3.5 text-rose-400" />
                ) : (
                  <Square className="w-3.5 h-3.5 text-slate-600" />
                )}
                <span>Destructive Action</span>
              </label>

              <label 
                onClick={() => handleToggleConfirmation(idx)} 
                className="flex items-center gap-1.5 cursor-pointer hover:text-slate-200"
              >
                {t.requiresConfirmation ? (
                  <CheckSquare className="w-3.5 h-3.5 text-indigo-400" />
                ) : (
                  <Square className="w-3.5 h-3.5 text-slate-600" />
                )}
                <span>Requires Approval</span>
              </label>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
