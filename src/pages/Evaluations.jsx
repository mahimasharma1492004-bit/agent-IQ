import React, { useState } from 'react';
import { CheckCircle2, Search, Filter, Sparkles } from 'lucide-react';
import EvaluationTable from '../components/EvaluationTable';

export default function Evaluations({ evaluations, onViewResult, onRunEvaluation, searchQuery }) {
  const [statusFilter, setStatusFilter] = useState('All');

  const filtered = evaluations.filter((item) => {
    const matchesStatus = statusFilter === 'All' || item.status === statusFilter;
    const matchesSearch = searchQuery
      ? item.agent.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.evaluation.toLowerCase().includes(searchQuery.toLowerCase())
      : true;
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-indigo-400" />
            Evaluation History & Log
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Audit trail of all test executions and safety benchmarks
          </p>
        </div>

        <button
          onClick={onRunEvaluation}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white text-xs font-semibold shadow-lg shadow-indigo-900/30 transition-all active:scale-95 shrink-0"
        >
          <Sparkles className="w-4 h-4 text-cyan-200" />
          <span>+ Run New Evaluation</span>
        </button>
      </div>

      {/* Filter Row */}
      <div className="flex items-center justify-between gap-4 bg-slate-900/40 p-3 rounded-xl border border-slate-800">
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400 font-medium mr-1 flex items-center gap-1">
            <Filter className="w-3.5 h-3.5" /> Filter Status:
          </span>
          {['All', 'Passed', 'Warning', 'Critical'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                statusFilter === st
                  ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <span className="text-xs font-mono text-slate-400 hidden sm:inline">
          Total Logs: <strong className="text-slate-200">{filtered.length}</strong>
        </span>
      </div>

      {/* Table */}
      <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-md shadow-lg">
        <EvaluationTable evaluations={filtered} onViewResult={onViewResult} />
      </div>
    </div>
  );
}
