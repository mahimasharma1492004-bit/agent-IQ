import React from 'react';
import { Bot, CheckCircle, AlertTriangle, Shield, Clock, ChevronRight } from 'lucide-react';

export default function AgentCard({ agent, onViewDetails, onRunEvalForAgent }) {
  const isHealthy = agent.status === 'Active' && agent.rawReliability >= 75;

  return (
    <div className="group relative p-5 rounded-2xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-md hover:border-indigo-500/40 hover:shadow-xl hover:shadow-indigo-950/20 transition-all duration-300 flex flex-col justify-between">
      <div>
        {/* Header */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700/60 flex items-center justify-center text-indigo-400 group-hover:bg-indigo-600/10 group-hover:border-indigo-500/30 transition-colors">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-slate-100 text-sm tracking-tight group-hover:text-indigo-300 transition-colors">
                {agent.name}
              </h4>
              <p className="text-[11px] text-slate-400 font-medium line-clamp-1">
                {agent.description}
              </p>
            </div>
          </div>

          <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold shrink-0 ${
            agent.status === 'Active'
              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
              : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
          }`}>
            <span className={`w-1.5 h-1.5 rounded-full ${agent.status === 'Active' ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
            {agent.status}
          </span>
        </div>

        {/* Reliability Gauge Bar */}
        <div className="mt-4 p-3 rounded-xl bg-slate-950/60 border border-slate-800/60">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="text-slate-400 font-medium flex items-center gap-1">
              <Shield className="w-3.5 h-3.5 text-indigo-400" /> Reliability Score
            </span>
            <span className="font-mono font-bold text-slate-100 text-xs">
              {agent.reliability}
            </span>
          </div>

          <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                agent.rawReliability >= 85
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-400'
                  : agent.rawReliability >= 75
                  ? 'bg-gradient-to-r from-indigo-500 to-cyan-400'
                  : 'bg-gradient-to-r from-amber-500 to-rose-500'
              }`}
              style={{ width: `${agent.rawReliability}%` }}
            />
          </div>
        </div>

        {/* Info Pills */}
        <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400">
          <div className="flex items-center gap-1 text-slate-400">
            <Clock className="w-3 h-3 text-slate-500" />
            <span>Eval: {agent.lastEvaluation}</span>
          </div>
          <div className="font-mono text-slate-400">
            {agent.testsCount} tests run
          </div>
        </div>
      </div>

      {/* Action Footer */}
      <div className="mt-4 pt-3 border-t border-slate-800/60 flex items-center gap-2">
        <button
          onClick={() => onViewDetails(agent)}
          className="flex-1 py-2 px-3 rounded-xl bg-slate-800/80 hover:bg-slate-800 text-slate-200 hover:text-white text-xs font-semibold border border-slate-700/80 hover:border-slate-600 transition-all flex items-center justify-center gap-1.5 shadow-sm"
        >
          <span>View Details</span>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
        </button>
        {onRunEvalForAgent && (
          <button
            onClick={() => onRunEvalForAgent(agent)}
            className="py-2 px-3 rounded-xl bg-indigo-600/10 hover:bg-indigo-600/20 text-indigo-300 hover:text-indigo-200 text-xs font-semibold border border-indigo-500/20 hover:border-indigo-500/40 transition-all"
            title="Run targeted evaluation on this agent"
          >
            Test
          </button>
        )}
      </div>
    </div>
  );
}
