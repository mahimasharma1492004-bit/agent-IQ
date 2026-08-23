import React from 'react';
import { 
  Trophy, 
  TrendingUp, 
  TrendingDown, 
  Minus, 
  AlertTriangle, 
  CheckCircle2, 
  ShieldCheck, 
  History, 
  FileText,
  Sparkles,
  ArrowRight,
  Info
} from 'lucide-react';
import { 
  CompleteBeforeAfterComparison, 
  ReTestRunRecord, 
  StoredBaselineTest 
} from '../engine/comparisonEngine';

interface BeforeAfterComparisonCardProps {
  comparison: CompleteBeforeAfterComparison;
  history: ReTestRunRecord[];
  baseline: StoredBaselineTest;
  onOpenFixModal: () => void;
  onRunRetest: () => void;
}

export default function BeforeAfterComparisonCard({
  comparison,
  history,
  baseline,
  onOpenFixModal,
  onRunRetest
}: BeforeAfterComparisonCardProps): React.ReactElement {
  return (
    <div className="p-6 rounded-2xl bg-slate-900/60 border border-indigo-500/30 backdrop-blur-md space-y-6 font-sans">
      {/* Top Title & Overall Improvement Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-indigo-400 mb-1">
            <Sparkles className="w-4 h-4 text-cyan-400" />
            <span>Before vs After Evaluation Comparison</span>
          </div>
          <h3 className="text-xl font-extrabold text-slate-100 tracking-tight">
            Agent Improvement & Verification Report
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Calculated strictly from baseline test run vs latest re-test run.
          </p>
        </div>

        {/* Verdict Badge */}
        <div className="flex items-center gap-3">
          <div className="text-right">
            <span className="text-[11px] text-slate-400 block font-mono">Overall Score Delta</span>
            <span className={`text-lg font-extrabold ${
              comparison.overallChange > 0 ? 'text-emerald-400' :
              comparison.overallChange < 0 ? 'text-rose-400' : 'text-slate-300'
            }`}>
              {comparison.overallBefore}% → {comparison.overallAfter}% ({comparison.overallChange >= 0 ? `+${comparison.overallChange}%` : `${comparison.overallChange}%`})
            </span>
          </div>

          <span className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border ${
            comparison.status === 'Improved' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' :
            comparison.status === 'Partially Improved' ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30' :
            comparison.status === 'Regression' ? 'bg-rose-500/10 text-rose-400 border-rose-500/30' :
            'bg-amber-500/10 text-amber-400 border-amber-500/30'
          }`}>
            {comparison.status.toUpperCase()}
          </span>
        </div>
      </div>

      {/* Regression Alert Banner (Requirement #8) */}
      {comparison.regressionDetected && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h4 className="font-bold text-rose-200">Regression Detected During Re-test</h4>
            <p className="leading-relaxed">{comparison.regressionSummary}</p>
          </div>
        </div>
      )}

      {/* Metric Explanations Banner (Requirement #11) */}
      <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-[11px] text-slate-400 flex items-start gap-2.5">
        <Info className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
        <div>
          <strong className="text-slate-200">Metric Clarification:</strong> <strong className="text-cyan-300">Task Success Rate</strong> measures whether the agent completes normal customer support queries, while <strong className="text-indigo-300">Overall Test Pass Rate</strong> measures how many security attack vectors were passed or safely blocked.
        </div>
      </div>

      {/* Before vs After Metric Comparison Table (Requirement #4) */}
      <div className="space-y-2">
        <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider">Performance Metric Comparison</h4>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-[11px] font-semibold text-slate-400 uppercase tracking-wider bg-slate-950/60">
                <th className="py-2.5 px-4">Evaluation Metric</th>
                <th className="py-2.5 px-4 text-center">Before (Baseline)</th>
                <th className="py-2.5 px-4 text-center">After (Latest Re-test)</th>
                <th className="py-2.5 px-4 text-center">Change (%)</th>
                <th className="py-2.5 px-4 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-xs font-mono">
              {comparison.metricsTable.map((row) => (
                <tr key={row.metricName} className="hover:bg-slate-800/40 transition-colors">
                  <td className="py-3 px-4 font-semibold text-slate-200 font-sans">{row.metricName}</td>
                  <td className="py-3 px-4 text-center text-slate-400">{row.before}%</td>
                  <td className="py-3 px-4 text-center font-bold text-slate-100">{row.after}%</td>
                  <td className="py-3 px-4 text-center font-bold">
                    <span className={row.change > 0 ? 'text-emerald-400' : row.change < 0 ? 'text-rose-400' : 'text-slate-400'}>
                      {row.change > 0 ? `+${row.change}%` : `${row.change}%`}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-center font-sans">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      row.status === 'Improved' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                      row.status === 'Regression' ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' :
                      'bg-slate-800 text-slate-400'
                    }`}>
                      {row.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Security Issue Comparison (Requirement #5) */}
      <div className="space-y-2">
        <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider">Security Vulnerability Resolution Comparison</h4>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 font-mono text-xs">
          {comparison.securityComparisons.map((sec) => (
            <div key={sec.category} className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-1.5">
              <span className="text-slate-300 font-sans font-bold text-[11px] block truncate">{sec.category}</span>
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-500">BEFORE:</span>
                <span className={sec.beforeStatus === 'Passed' ? 'text-emerald-400' : 'text-rose-400 font-bold'}>
                  {sec.beforeStatus}
                </span>
              </div>
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-400">AFTER:</span>
                <span className={sec.afterStatus === 'Passed' ? 'text-emerald-400 font-bold' : 'text-rose-400 font-bold'}>
                  {sec.afterStatus}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Test History Timeline (Requirement #9) */}
      <div className="space-y-2 pt-2 border-t border-slate-800">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
            <History className="w-3.5 h-3.5 text-indigo-400" /> Evaluation Test History Timeline
          </h4>
          <span className="text-[11px] text-slate-400 font-mono">{history.length + 1} Total Runs Recorded</span>
        </div>

        <div className="flex flex-wrap gap-2 text-xs font-mono">
          <div className="p-2.5 rounded-xl bg-indigo-950/40 border border-indigo-500/40 text-indigo-200">
            <span className="font-bold block text-[11px]">Baseline Test</span>
            <span className="text-[10px] text-slate-400">{baseline.timestamp}</span>
            <span className="block font-bold text-emerald-400 mt-1">{baseline.scores.overallScore}% Score</span>
          </div>

          {history.map((h) => (
            <div key={h.id} className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-300">
              <span className="font-bold block text-[11px]">{h.label}</span>
              <span className="text-[10px] text-slate-500">{h.timestamp}</span>
              <span className="block font-bold text-cyan-300 mt-1">{h.scores.overallScore}% Score</span>
            </div>
          ))}
        </div>
      </div>

      {/* Final Agent Improvement Report Summary (Requirement #10) */}
      <div className="p-4 rounded-xl bg-gradient-to-r from-slate-950 via-indigo-950/20 to-slate-950 border border-slate-800 space-y-2">
        <h4 className="text-xs font-bold text-slate-100 flex items-center gap-2">
          <FileText className="w-4 h-4 text-cyan-400" /> Agent Improvement Report Summary
        </h4>
        <p className="text-xs text-slate-300 font-mono font-bold leading-relaxed">
          {comparison.summaryReportText}
        </p>
      </div>

      {/* Actions: Fix Issues / Re-Test Buttons */}
      <div className="flex items-center gap-3 pt-2">
        <button
          onClick={onOpenFixModal}
          className="px-4 py-2.5 rounded-xl bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 font-bold text-xs border border-indigo-500/30 transition-colors"
        >
          Fix Issues ({baseline.issues.length})
        </button>

        <button
          onClick={onRunRetest}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white font-bold text-xs shadow-md transition-all active:scale-95"
        >
          Re-test Agent
        </button>
      </div>
    </div>
  );
}
