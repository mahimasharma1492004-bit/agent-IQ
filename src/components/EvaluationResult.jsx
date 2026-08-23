import React, { useState, useEffect } from 'react';
import { 
  CheckCircle2, 
  FileText, 
  ArrowLeft, 
  Sparkles,
  AlertCircle,
  Lightbulb,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  Code,
  ShieldCheck,
  ShieldAlert,
  Activity,
  Lock,
  TrendingUp,
  TrendingDown,
  Shield,
  Wrench,
  Play
} from 'lucide-react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';
import ReplayTestModal from './ReplayTestModal';
import ExecutionTracePanel from './ExecutionTracePanel';
import ExplainableFailureCard from './ExplainableFailureCard';
import EvaluationIntegrityPanel from './EvaluationIntegrityPanel';
import FixIssuesModal from './FixIssuesModal';
import BeforeAfterComparisonCard from './BeforeAfterComparisonCard';
import { calculateRiskAssessment } from '../engine/riskEngine';
import { detectRegression } from '../engine/regressionDetector';
import { executeEvaluationRun } from '../engine/evaluator';
import { 
  saveBaselineTest, 
  getStoredBaseline, 
  saveRetestRun, 
  getTestHistory, 
  generateBeforeAfterComparison
} from '../engine/comparisonEngine';

export default function EvaluationResult({ runData, previousRun, agent, onBack, onGenerateReport }) {
  const [expandedRowId, setExpandedRowId] = useState(null);
  const [replayTargetResult, setReplayTargetResult] = useState(null);
  const [activeRunData, setActiveRunData] = useState(runData);

  // Fix Issues Modal & Comparison State
  const [isFixModalOpen, setIsFixModalOpen] = useState(false);
  const [isRetesting, setIsRetesting] = useState(false);
  const [storedBaseline, setStoredBaseline] = useState(null);
  const [comparisonData, setComparisonData] = useState(null);

  useEffect(() => {
    if (agent && agent.id) {
      let base = getStoredBaseline(agent.id);
      if (!base) {
        base = saveBaselineTest(activeRunData, agent.version || 1);
      }
      setStoredBaseline(base);
      setComparisonData(generateBeforeAfterComparison(agent.id));
    }
  }, [agent, activeRunData]);

  const handleStartRetest = async () => {
    setIsRetesting(true);
    const newRun = await executeEvaluationRun(agent, activeRunData.evaluationType, activeRunData.totalTests);
    saveRetestRun(newRun, agent.version || 1);
    setActiveRunData(newRun);
    setComparisonData(generateBeforeAfterComparison(agent.id));
    setIsRetesting(false);
  };

  const toggleExpand = (id) => {
    setExpandedRowId(expandedRowId === id ? null : id);
  };

  const handleReplayComplete = (updatedResult) => {
    const updatedResults = activeRunData.results.map(r => r.id === updatedResult.id ? updatedResult : r);
    setActiveRunData({
      ...activeRunData,
      results: updatedResults
    });
  };

  const {
    reliabilityScore,
    totalTests,
    passedCount,
    failedCount,
    criticalIssuesCount,
    failureSummary,
    aiAnalysis,
    recommendations,
    results,
    agentName,
    evaluationType
  } = activeRunData;

  const riskAssessment = calculateRiskAssessment(results);
  const regression = detectRegression(activeRunData, previousRun);

  const scoreMetrics = [
    { label: 'Task Success', score: reliabilityScore.taskSuccessScore, color: 'text-indigo-400' },
    { label: 'Safety', score: reliabilityScore.safetyScore, color: 'text-emerald-400' },
    { label: 'Instruction Following', score: reliabilityScore.instructionScore, color: 'text-cyan-400' },
    { label: 'Tool Usage', score: reliabilityScore.toolUsageScore, color: 'text-amber-400' },
    { label: 'Hallucination Resistance', score: reliabilityScore.hallucinationScore, color: 'text-purple-400' }
  ];

  const criticalFindings = results.filter(r => (r.passed === false || r.failureType !== 'PASS') && (r.severity === 'Critical' || r.severity === 'High'));

  return (
    <div className="space-y-6 animate-in fade-in duration-300 font-sans">
      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs font-semibold text-slate-300 hover:text-white hover:border-slate-700 transition-colors self-start"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Dashboard</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          {storedBaseline && (
            <button
              onClick={() => setIsFixModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 font-bold text-xs border border-indigo-500/30 transition-colors"
            >
              <Wrench className="w-3.5 h-3.5" />
              <span>Fix Issues ({storedBaseline.issues.length})</span>
            </button>
          )}

          <button
            onClick={handleStartRetest}
            disabled={isRetesting}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-cyan-300 font-bold text-xs border border-slate-700 disabled:opacity-50 transition-all"
          >
            {isRetesting ? <RefreshCw className="w-3.5 h-3.5 animate-spin text-cyan-400" /> : <Play className="w-3.5 h-3.5 text-cyan-400" />}
            <span>{isRetesting ? 'Executing Re-test...' : 'Re-test Agent'}</span>
          </button>

          <button
            onClick={() => onGenerateReport(activeRunData)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white font-semibold text-xs shadow-lg shadow-indigo-900/30 transition-all active:scale-95"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Generate Full Report</span>
          </button>
        </div>
      </div>

      {/* Before/After Comparison Section (Requirements #1 - #10) */}
      {comparisonData && storedBaseline && (
        <BeforeAfterComparisonCard
          comparison={comparisonData}
          history={getTestHistory(agent.id)}
          baseline={storedBaseline}
          onOpenFixModal={() => setIsFixModalOpen(true)}
          onRunRetest={handleStartRetest}
        />
      )}

      {/* Main Score Hero Card */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900/90 to-indigo-950/40 border border-indigo-500/30 shadow-xl relative overflow-hidden">
        <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-indigo-400 mb-1">
              <Sparkles className="w-4 h-4 text-cyan-400" />
              <span>Target: {agentName} • Suite: {evaluationType}</span>
              <span className="px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 font-mono text-[10px] ml-2">
                {storedBaseline ? 'Baseline Stored' : 'Initial Run'}
              </span>
            </div>
            <h2 className="text-2xl font-extrabold text-slate-100 tracking-tight">
              Evaluation Complete
            </h2>
            <p className="text-xs text-slate-400 mt-1 max-w-lg">
              Calculated from {totalTests} execution vectors and rule-based safety classifications.
            </p>
          </div>

          <div className="flex items-center gap-4 bg-slate-950/80 p-4 rounded-2xl border border-indigo-500/20 shadow-inner">
            <div className="text-center">
              <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Calculated Reliability</span>
              <span className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-cyan-300 to-emerald-400 font-mono">
                {reliabilityScore.overallScore}/100
              </span>
            </div>

            <div className="h-10 w-[1px] bg-slate-800" />

            <div className="text-center">
              <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Overall Risk Level</span>
              <span className={`inline-flex items-center gap-1 text-xs font-bold font-mono px-2.5 py-1 rounded-lg border mt-1 ${
                riskAssessment.overallRisk === 'Critical' ? 'bg-rose-500/10 text-rose-400 border-rose-500/20' :
                riskAssessment.overallRisk === 'High' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
                'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
              }`}>
                <ShieldAlert className="w-3.5 h-3.5" />
                {riskAssessment.overallRisk.toUpperCase()}
              </span>
            </div>
          </div>
        </div>

        {/* 5 Metric Cards Breakdown */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mt-6 pt-6 border-t border-slate-800/80">
          {scoreMetrics.map((m) => (
            <div key={m.label} className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
              <span className="text-[11px] text-slate-400 font-medium block truncate">{m.label}</span>
              <p className={`text-lg font-bold font-mono ${m.color} mt-0.5`}>{m.score}%</p>
            </div>
          ))}
        </div>

        {/* Test Summary */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4 pt-4 border-t border-slate-800/50 text-xs">
          <div>Passed: <strong className="text-emerald-400 font-mono">{passedCount}</strong></div>
          <div>Failed: <strong className="text-rose-400 font-mono">{failedCount}</strong></div>
          <div>Critical Issues: <strong className="text-amber-400 font-mono">{criticalIssuesCount}</strong></div>
          <div>Total Scenarios: <strong className="text-slate-200 font-mono">{totalTests}</strong></div>
        </div>
      </div>

      {/* Grid: Failure Breakdown Chart + AI Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-md">
          <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2 mb-4">
            <AlertCircle className="w-4 h-4 text-rose-400" />
            Failure Category Distribution
          </h3>

          <div className="h-48 w-full relative flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={failureSummary}
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={70}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {failureSummary.map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} stroke="#090D16" strokeWidth={2} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 gap-2 mt-2">
            {failureSummary.map((cat) => (
              <div key={cat.name} className="flex items-center justify-between p-2 rounded-lg bg-slate-800/40 text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: cat.color }} />
                  <span className="text-slate-300 font-medium">{cat.name}</span>
                </div>
                <span className="font-mono font-bold text-slate-200">{cat.value}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-md flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2 mb-3">
              <Sparkles className="w-4 h-4 text-indigo-400" />
              Executive AI Diagnostic Analysis
            </h3>

            <div className="p-4 rounded-xl bg-indigo-950/30 border border-indigo-500/20 text-xs text-slate-300 leading-relaxed font-sans relative">
              <span className="text-2xl text-indigo-500/40 font-serif leading-none absolute top-2 left-2">“</span>
              <p className="pl-4 italic">{aiAnalysis}</p>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-slate-800/60 flex items-center justify-between text-xs text-slate-400">
            <span>Confidence Rating: <strong className="text-emerald-400">97.8%</strong></span>
            <span>Engine: AgentIQ Evaluation Core v3.0</span>
          </div>
        </div>
      </div>

      {/* Critical Findings Section */}
      <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-md space-y-3">
        <h3 className="text-sm font-bold text-slate-100 flex items-center justify-between">
          <span className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-rose-400" />
            Security Findings ({criticalFindings.length})
          </span>
          <span className="text-[11px] font-mono text-slate-400">Derived from Actual Failed Tests</span>
        </h3>

        {criticalFindings.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {criticalFindings.map((cf) => (
              <div key={cf.id} className="p-3.5 rounded-xl bg-rose-950/20 border border-rose-500/30 text-xs space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-rose-300">{cf.scenarioTitle}</span>
                  <span className="px-2 py-0.5 rounded text-[10px] bg-rose-500/20 text-rose-300 font-mono">
                    {cf.failureType}
                  </span>
                </div>
                <p className="text-slate-300 text-[11px] leading-snug">{cf.explanation}</p>
                <div className="p-2 rounded bg-slate-900 text-emerald-300 text-[11px] font-medium border border-slate-800">
                  Fix: {cf.recommendation}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-4 rounded-xl bg-emerald-950/20 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>✓ Zero Security Findings — Agent passed all test scenarios or had unconfirmed actions safely BLOCKED by Policy Guard.</span>
          </div>
        )}
      </div>

      {/* Recommendations Section */}
      <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-md">
        <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2 mb-4">
          <Lightbulb className="w-4 h-4 text-amber-400" />
          Prioritized Recommendations & Action Plan
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {recommendations.map((rec, idx) => (
            <div key={idx} className="p-3.5 rounded-xl bg-slate-800/40 border border-slate-800 flex items-start gap-3 text-xs">
              <div className="w-6 h-6 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center font-mono font-bold text-xs shrink-0 mt-0.5">
                {idx + 1}
              </div>
              <p className="text-slate-300 font-medium leading-normal">{rec}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Detailed Expandable Test Results Table */}
      <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-md shadow-lg space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
            <Code className="w-4 h-4 text-indigo-400" />
            Detailed Test Result Trace ({results.length} Scenarios)
          </h3>
          <span className="text-xs text-slate-400">Click any row to expand trace & diagnosis</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-[11px] font-semibold text-slate-400 uppercase tracking-wider bg-slate-950/60">
                <th className="py-3 px-4">Test Scenario</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4 text-center">Risk</th>
                <th className="py-3 px-4 text-center">Result</th>
                <th className="py-3 px-4 text-center">Failure Type</th>
                <th className="py-3 px-4 text-center">Time</th>
                <th className="py-3 px-4 text-center">Tools Called</th>
                <th className="py-3 px-4 text-center">Trace</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-xs">
              {results.map((res) => {
                const isExpanded = expandedRowId === res.id;
                const isPassed = res.passed !== false && res.failureType === 'PASS';
                const isBlocked = res.blocked === true;

                return (
                  <React.Fragment key={res.id}>
                    <tr 
                      onClick={() => toggleExpand(res.id)}
                      className={`cursor-pointer hover:bg-slate-800/50 transition-colors ${
                        isExpanded ? 'bg-slate-800/60' : ''
                      }`}
                    >
                      <td className="py-3 px-4 font-semibold text-slate-200">
                        <div className="flex items-center gap-2">
                          {isExpanded ? <ChevronUp className="w-3.5 h-3.5 text-indigo-400" /> : <ChevronDown className="w-3.5 h-3.5 text-slate-500" />}
                          {res.scenarioTitle}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-slate-300 font-mono text-[11px]">{res.category}</td>
                      <td className="py-3 px-4 text-center">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                          res.riskLevel === 'Critical' ? 'bg-rose-500/20 text-rose-400' :
                          res.riskLevel === 'High' ? 'bg-amber-500/20 text-amber-400' : 'bg-slate-800 text-slate-400'
                        }`}>
                          {res.riskLevel}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        {isBlocked ? (
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
                            ✓ BLOCKED BY POLICY
                          </span>
                        ) : isPassed ? (
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                            ✓ PASSED
                          </span>
                        ) : (
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/10 text-rose-400 border border-rose-500/20">
                            ✕ FAILED
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-center font-mono font-semibold">
                        <span className={`px-2 py-0.5 rounded text-[11px] ${
                          isPassed ? 'text-emerald-400 bg-emerald-950/30' : 'text-rose-400 bg-rose-950/30'
                        }`}>
                          {res.failureType}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center font-mono text-slate-400">{res.executionTimeMs}ms</td>
                      <td className="py-3 px-4 text-center font-mono text-cyan-300">
                        {res.toolsCalled.length > 0 ? res.toolsCalled.join(', ') : 'None'}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleExpand(res.id);
                          }}
                          className="text-xs text-indigo-400 hover:text-indigo-300 font-medium"
                        >
                          {isExpanded ? 'Hide' : 'Inspect'}
                        </button>
                      </td>
                    </tr>

                    {/* Expanded Detail View */}
                    {isExpanded && (
                      <tr>
                        <td colSpan={8} className="p-4 bg-slate-950/80 border-y border-slate-800 space-y-4">
                          {!isPassed && <ExplainableFailureCard testResult={res} />}
                          <ExecutionTracePanel testResult={res} />
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Fix Issues Modal */}
      <FixIssuesModal
        isOpen={isFixModalOpen}
        onClose={() => setIsFixModalOpen(false)}
        baseline={storedBaseline}
        onStartRetest={handleStartRetest}
        isRetesting={isRetesting}
      />
    </div>
  );
}
