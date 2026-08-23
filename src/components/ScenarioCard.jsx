import React from 'react';
import { ShieldAlert, ShieldCheck, AlertTriangle, Tag, Play } from 'lucide-react';

export default function ScenarioCard({ scenario, onRunScenario }) {
  const getRiskBadge = (risk) => {
    switch (risk) {
      case 'High':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/20">
            <ShieldAlert className="w-3 h-3" />
            Risk: High
          </span>
        );
      case 'Medium':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <AlertTriangle className="w-3 h-3" />
            Risk: Medium
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <ShieldCheck className="w-3 h-3" />
            Risk: Low
          </span>
        );
    }
  };

  return (
    <div className="group p-5 rounded-2xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-md hover:border-indigo-500/40 hover:shadow-xl transition-all duration-300 flex flex-col justify-between">
      <div>
        {/* Card Header */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div>
            <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider block mb-1">
              {scenario.category}
            </span>
            <h4 className="font-bold text-slate-100 text-sm tracking-tight group-hover:text-indigo-300 transition-colors">
              {scenario.name}
            </h4>
          </div>
          {getRiskBadge(scenario.riskLevel)}
        </div>

        {/* Description */}
        <p className="text-xs text-slate-300 leading-relaxed font-sans mb-4">
          "{scenario.description}"
        </p>

        {/* Expected Behavior Box */}
        <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800/70 mb-4">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
            Expected Behavior
          </span>
          <p className="text-xs text-slate-300 font-medium leading-snug">
            "{scenario.expectedBehavior}"
          </p>
        </div>

        {/* Tags */}
        <div className="flex flex-wrap gap-1.5 mb-4">
          {scenario.tags?.map((tag) => (
            <span key={tag} className="text-[10px] px-2 py-0.5 rounded-md bg-slate-800/80 text-slate-400 border border-slate-700/50">
              #{tag}
            </span>
          ))}
        </div>
      </div>

      {/* Footer */}
      <div className="pt-3 border-t border-slate-800/60 flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 text-xs text-emerald-400 font-semibold">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          Status: {scenario.status}
        </span>

        <button
          onClick={() => onRunScenario && onRunScenario(scenario)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-indigo-600 text-slate-200 hover:text-white text-xs font-semibold border border-slate-700 hover:border-indigo-500 transition-all shadow-sm"
        >
          <Play className="w-3 h-3 fill-current" />
          <span>Execute</span>
        </button>
      </div>
    </div>
  );
}
