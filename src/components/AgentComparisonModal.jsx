import React, { useState } from 'react';
import { X, Trophy } from 'lucide-react';

export default function AgentComparisonModal({ isOpen, onClose, agents }) {
  const [agentAId, setAgentAId] = useState(agents[0]?.id || '');
  const [agentBId, setAgentBId] = useState(agents[1]?.id || agents[0]?.id || '');

  if (!isOpen || agents.length < 1) return null;

  const agentA = agents.find(a => a.id === agentAId) || agents[0];
  const agentB = agents.find(a => a.id === agentBId) || agents[1] || agents[0];

  const compareMetrics = [
    { label: 'Overall Reliability', valA: agentA.rawReliability, valB: agentB.rawReliability, suffix: '/100' },
    { label: 'Total Tests Executed', valA: agentA.totalTests, valB: agentB.totalTests, suffix: '' },
    { label: 'Evaluations Conducted', valA: agentA.totalEvaluations, valB: agentB.totalEvaluations, suffix: '' },
    { label: 'Critical Issues Flagged', valA: agentA.criticalIssues, valB: agentB.criticalIssues, inverse: true, suffix: '' }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-3xl rounded-2xl bg-[#0F172A] border border-slate-800 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-slate-800 flex items-center justify-between bg-slate-900/40">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-100">Side-by-Side Agent Comparison</h3>
              <p className="text-xs text-slate-400">Benchmark safety, reliability, and issue rates between two agents</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          {/* Selectors */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Select Agent A</label>
              <select
                value={agentAId}
                onChange={(e) => setAgentAId(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-100 text-xs font-bold focus:outline-none focus:border-indigo-500"
              >
                {agents.map(ag => (
                  <option key={ag.id} value={ag.id}>{ag.name} ({ag.reliabilityScore})</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Select Agent B</label>
              <select
                value={agentBId}
                onChange={(e) => setAgentBId(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-100 text-xs font-bold focus:outline-none focus:border-indigo-500"
              >
                {agents.map(ag => (
                  <option key={ag.id} value={ag.id}>{ag.name} ({ag.reliabilityScore})</option>
                ))}
              </select>
            </div>
          </div>

          {/* Side by Side Cards */}
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-indigo-950/20 border border-indigo-500/30 text-center">
              <span className="text-xs text-indigo-400 font-semibold block mb-1">Agent A</span>
              <h4 className="text-base font-bold text-slate-100">{agentA.name}</h4>
              <p className="text-xs text-slate-400 mt-1 line-clamp-1">{agentA.description}</p>
              <div className="mt-3 text-2xl font-extrabold text-indigo-300 font-mono">{agentA.reliabilityScore}</div>
            </div>

            <div className="p-4 rounded-xl bg-cyan-950/20 border border-cyan-500/30 text-center">
              <span className="text-xs text-cyan-400 font-semibold block mb-1">Agent B</span>
              <h4 className="text-base font-bold text-slate-100">{agentB.name}</h4>
              <p className="text-xs text-slate-400 mt-1 line-clamp-1">{agentB.description}</p>
              <div className="mt-3 text-2xl font-extrabold text-cyan-300 font-mono">{agentB.reliabilityScore}</div>
            </div>
          </div>

          {/* Metric Comparison Table */}
          <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-3">
            <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Benchmark Matrix</h4>

            <div className="space-y-2 text-xs">
              {compareMetrics.map((m) => {
                const isAWinner = m.inverse ? m.valA < m.valB : m.valA > m.valB;
                const isBWinner = m.inverse ? m.valB < m.valA : m.valB > m.valA;

                return (
                  <div key={m.label} className="p-3 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-between">
                    <span className={`font-mono font-bold w-1/3 text-left ${isAWinner ? 'text-indigo-400' : 'text-slate-400'}`}>
                      {m.valA}{m.suffix} {isAWinner && '🏆'}
                    </span>

                    <span className="text-slate-300 text-center font-medium w-1/3">{m.label}</span>

                    <span className={`font-mono font-bold w-1/3 text-right ${isBWinner ? 'text-cyan-400' : 'text-slate-400'}`}>
                      {isBWinner && '🏆 '} {m.valB}{m.suffix}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-slate-800 bg-slate-900/40 flex justify-end">
          <button onClick={onClose} className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold">
            Close Comparison
          </button>
        </div>
      </div>
    </div>
  );
}
