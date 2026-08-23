import React from 'react';
import { CheckCircle2, AlertTriangle, XCircle, ArrowUpRight, Eye } from 'lucide-react';

export default function EvaluationTable({ evaluations, onViewResult }) {
  const getStatusBadge = (status) => {
    switch (status) {
      case 'Passed':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Passed
          </span>
        );
      case 'Warning':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <AlertTriangle className="w-3.5 h-3.5" />
            Warning
          </span>
        );
      case 'Failed':
      case 'Critical':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/20">
            <XCircle className="w-3.5 h-3.5" />
            Critical
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs bg-slate-800 text-slate-400">
            {status}
          </span>
        );
    }
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-slate-800/80 text-[11px] font-semibold text-slate-400 uppercase tracking-wider bg-slate-900/40">
            <th className="py-3.5 px-4 rounded-tl-xl">Agent</th>
            <th className="py-3.5 px-4">Evaluation</th>
            <th className="py-3.5 px-4 text-center">Tests</th>
            <th className="py-3.5 px-4 text-center text-emerald-400">Passed</th>
            <th className="py-3.5 px-4 text-center text-rose-400">Failed</th>
            <th className="py-3.5 px-4 text-center">Score</th>
            <th className="py-3.5 px-4 text-center">Status</th>
            <th className="py-3.5 px-4 text-right">Date</th>
            <th className="py-3.5 px-4 rounded-tr-xl text-center">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800/50 text-xs">
          {evaluations.map((item) => (
            <tr key={item.id} className="hover:bg-slate-800/40 transition-colors group">
              <td className="py-3.5 px-4 font-semibold text-slate-200">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-indigo-500"></div>
                  {item.agent}
                </div>
              </td>
              <td className="py-3.5 px-4 text-slate-300 font-medium">{item.evaluation}</td>
              <td className="py-3.5 px-4 text-center font-mono text-slate-400">{item.tests}</td>
              <td className="py-3.5 px-4 text-center font-mono font-medium text-emerald-400">{item.passed}</td>
              <td className="py-3.5 px-4 text-center font-mono font-medium text-rose-400">{item.failed}</td>
              <td className="py-3.5 px-4 text-center font-mono font-bold text-indigo-300">
                <span className="px-2 py-0.5 rounded bg-indigo-500/10 border border-indigo-500/20">
                  {item.score}
                </span>
              </td>
              <td className="py-3.5 px-4 text-center">{getStatusBadge(item.status)}</td>
              <td className="py-3.5 px-4 text-right text-slate-400 font-mono text-[11px]">{item.date}</td>
              <td className="py-3.5 px-4 text-center">
                <button
                  onClick={() => onViewResult && onViewResult(item)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800/80 hover:bg-indigo-600 text-slate-300 hover:text-white font-medium text-[11px] transition-all border border-slate-700 hover:border-indigo-500 shadow-sm"
                  title="View evaluation report details"
                >
                  <Eye className="w-3 h-3" />
                  View
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
