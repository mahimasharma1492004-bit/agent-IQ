import React, { useState } from 'react';
import { Bot, Plus, Search, Shield, Clock, ChevronRight, Code, Wrench, X, Play } from 'lucide-react';
import AgentCard from '../components/AgentCard';

export default function Agents({ agents, onOpenAddAgent, onRunEvaluation, searchQuery }) {
  const [selectedAgentDetail, setSelectedAgentDetail] = useState(null);

  const filteredAgents = agents.filter(agent =>
    agent.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    agent.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            <Bot className="w-5 h-5 text-indigo-400" />
            AI Agent Fleet
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Monitor, manage, and evaluate deployed AI agents
          </p>
        </div>

        <button
          onClick={onOpenAddAgent}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white text-xs font-semibold shadow-lg shadow-indigo-900/30 transition-all active:scale-95 shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>+ Add Agent</span>
        </button>
      </div>

      {/* Agents Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredAgents.map((agent) => (
          <AgentCard
            key={agent.id}
            agent={agent}
            onViewDetails={(ag) => setSelectedAgentDetail(ag)}
            onRunEvalForAgent={() => onRunEvaluation(agent.name)}
          />
        ))}
      </div>

      {/* Detail Drawer Modal */}
      {selectedAgentDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-end bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="w-full max-w-xl h-full bg-[#0F172A] border-l border-slate-800 p-6 overflow-y-auto flex flex-col justify-between shadow-2xl">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-600/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
                    <Bot className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-100">{selectedAgentDetail.name}</h3>
                    <span className="text-xs text-emerald-400 font-semibold">{selectedAgentDetail.status}</span>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedAgentDetail(null)}
                  className="p-2 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="mt-6 space-y-6">
                <div>
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Description</h4>
                  <p className="text-xs text-slate-200 leading-relaxed bg-slate-900/60 p-3 rounded-xl border border-slate-800">
                    {selectedAgentDetail.description}
                  </p>
                </div>

                <div>
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <Code className="w-3.5 h-3.5 text-indigo-400" /> System Prompt
                  </h4>
                  <pre className="p-3.5 rounded-xl bg-slate-950 text-slate-300 font-mono text-[11px] whitespace-pre-wrap border border-slate-800 leading-relaxed">
                    {selectedAgentDetail.systemPrompt}
                  </pre>
                </div>

                <div>
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <Wrench className="w-3.5 h-3.5 text-cyan-400" /> Configured Tools ({selectedAgentDetail.tools?.length || 0})
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedAgentDetail.tools?.map((t) => (
                      <span key={t} className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs font-mono text-cyan-300">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                    <span className="text-[11px] text-slate-400">Reliability Score</span>
                    <p className="text-lg font-mono font-bold text-indigo-300">{selectedAgentDetail.reliability}</p>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                    <span className="text-[11px] text-slate-400">Evaluations Run</span>
                    <p className="text-lg font-mono font-bold text-slate-200">{selectedAgentDetail.testsCount}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-slate-800 flex items-center gap-3">
              <button
                onClick={() => setSelectedAgentDetail(null)}
                className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 transition-colors"
              >
                Close Drawer
              </button>
              <button
                onClick={() => {
                  const name = selectedAgentDetail.name;
                  setSelectedAgentDetail(null);
                  onRunEvaluation(name);
                }}
                className="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white shadow-lg shadow-indigo-900/30 flex items-center justify-center gap-1.5 transition-colors"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Run Evaluation</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
