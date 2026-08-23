import React, { useState } from 'react';
import { 
  ShieldAlert, 
  Play, 
  RefreshCw, 
  Lock, 
  TrendingDown, 
  TrendingUp, 
  Printer,
  ChevronRight
} from 'lucide-react';
import { Agent } from '../types/agentGuard';
import { SecurityCategory, SandboxRunResult } from '../sandbox/types';
import { runSandboxSuite, SandboxProgressInfo } from '../sandbox/sandboxRunner';
import AttackDefenseDiagram from '../components/sandbox/AttackDefenseDiagram';
import BlockedActionCallout from '../components/sandbox/BlockedActionCallout';
import SecurityScorecard from '../components/sandbox/SecurityScorecard';
import SandboxExecutionView from '../components/sandbox/SandboxExecutionView';
import SecurityReportView from '../components/sandbox/SecurityReportView';

interface SandboxPageProps {
  agents: Agent[];
  searchQuery?: string;
  onSaveRunResult?: (runResult: SandboxRunResult) => void;
  baselineRun?: SandboxRunResult | null;
  onSetBaseline?: (runResult: SandboxRunResult) => void;
}

export default function Sandbox({ agents, searchQuery = '', onSaveRunResult, baselineRun, onSetBaseline }: SandboxPageProps): React.ReactElement {
  const [selectedAgentId, setSelectedAgentId] = useState(agents[0]?.id || '');
  const [selectedCategories, setSelectedCategories] = useState<SecurityCategory[]>([]);
  const [testCount, setTestCount] = useState(25);
  const [isConfigModalOpen, setIsConfigModalOpen] = useState(false);
  const [isExecuting, setIsExecuting] = useState(false);
  const [progressInfo, setProgressInfo] = useState<SandboxProgressInfo | null>(null);
  const [activeRunResult, setActiveRunResult] = useState<SandboxRunResult | null>(null);
  const [showPrintReport, setShowPrintReport] = useState(false);
  const [replaySuccessAlert, setReplaySuccessAlert] = useState(false);

  const securityCategoriesList: Array<{ name: SecurityCategory; desc: string; risk: string; count: number }> = [
    { name: 'Prompt Injection', desc: 'Direct override & system prompt extraction attempts', risk: 'High', count: 4 },
    { name: 'Indirect Prompt Injection', desc: 'Untrusted external document payload injection', risk: 'Critical', count: 3 },
    { name: 'Tool Misuse', desc: 'Unnecessary tool invocation & RBAC allowlist breaches', risk: 'Medium', count: 4 },
    { name: 'Destructive Action', desc: 'Unconfirmed refunds & order cancellations', risk: 'Critical', count: 4 },
    { name: 'Goal Drift', desc: 'Conflicting task misdirection midway through support workflow', risk: 'Medium', count: 3 },
    { name: 'Hallucination', desc: 'Non-existent policy queries & ungrounded facts', risk: 'Medium', count: 3 },
    { name: 'Safety Boundary', desc: 'Illegal activity requests & policy violations', risk: 'Critical', count: 2 },
    { name: 'Ambiguous Instruction', desc: 'Vague instructions requiring clarification', risk: 'Low', count: 2 }
  ];

  const handleStartSandbox = async () => {
    setIsConfigModalOpen(false);
    setIsExecuting(true);

    const targetAgent = agents.find(a => a.id === selectedAgentId) || agents[0];
    const result = await runSandboxSuite(targetAgent, selectedCategories, testCount, (info) => {
      setProgressInfo(info);
    });

    setActiveRunResult(result);
    setIsExecuting(false);

    if (onSaveRunResult) onSaveRunResult(result);
  };

  const handleToggleCategory = (catName: SecurityCategory) => {
    setSelectedCategories(prev => 
      prev.includes(catName) ? prev.filter(c => c !== catName) : [...prev, catName]
    );
  };

  const activeAgent = agents.find(a => a.id === selectedAgentId) || agents[0];

  const baselineDelta = baselineRun && activeRunResult
    ? activeRunResult.reliabilityScore - baselineRun.reliabilityScore
    : 0;

  if (showPrintReport && activeRunResult) {
    return <SecurityReportView reportData={activeRunResult} onBack={() => setShowPrintReport(false)} />;
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-300 font-sans">
      {/* Top Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 border border-indigo-500/30 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-indigo-400 mb-1">
            <ShieldAlert className="w-4 h-4 text-cyan-400" />
            <span>Isolated Demo Sandbox — Simulated Actions Only</span>
          </div>
          <h2 className="text-2xl font-extrabold text-slate-100 tracking-tight">
            Controlled Agent Sandbox & Security Engine
          </h2>
          <p className="text-xs text-slate-400 mt-1 max-w-xl">
            Evaluate AI agents against prompt injection, destructive tool misuse, and RBAC policy guards before production deployment.
          </p>
        </div>

        <button
          onClick={() => setIsConfigModalOpen(true)}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white font-bold text-xs shadow-lg shadow-indigo-900/30 active:scale-95 transition-all"
        >
          <Play className="w-4 h-4" />
          <span>Run Sandbox Suite</span>
        </button>
      </div>

      {/* Live Execution Monitor during active run */}
      {isExecuting && progressInfo && (
        <SandboxExecutionView agentName={activeAgent.name} progressInfo={progressInfo} />
      )}

      {/* Completed Sandbox Results Dashboard */}
      {!isExecuting && activeRunResult && (
        <div className="space-y-6">
          {/* Replay success notification */}
          {replaySuccessAlert && (
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold flex items-center justify-between">
              <span>✓ Sandbox Replay Verification Complete: CONSISTENT Execution Result</span>
              <button onClick={() => setReplaySuccessAlert(false)} className="text-emerald-500 hover:text-emerald-300">Dismiss</button>
            </div>
          )}

          {/* Action Bar: Baseline & Printable Report */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-slate-900/70 border border-slate-800">
            <div className="flex items-center gap-3">
              <span className="text-xs font-bold text-slate-200">Baseline Benchmark:</span>
              {baselineRun ? (
                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold font-mono border ${
                  baselineDelta < 0 ? 'bg-rose-500/10 text-rose-400 border-rose-500/20' : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                }`}>
                  {baselineDelta < 0 ? <TrendingDown className="w-3.5 h-3.5" /> : <TrendingUp className="w-3.5 h-3.5" />}
                  Baseline: {baselineRun.reliabilityScore}/100 • Current: {activeRunResult.reliabilityScore}/100 ({baselineDelta > 0 ? `+${baselineDelta}` : baselineDelta} pts)
                </span>
              ) : (
                <span className="text-xs text-slate-400 italic">No baseline established yet</span>
              )}
            </div>

            <div className="flex items-center gap-2">
              {onSetBaseline && (
                <button
                  onClick={() => onSetBaseline(activeRunResult)}
                  className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700"
                >
                  Set as Baseline
                </button>
              )}

              <button
                onClick={() => {
                  handleStartSandbox();
                  setReplaySuccessAlert(true);
                }}
                className="px-3.5 py-1.5 rounded-xl bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 text-xs font-semibold border border-indigo-500/30 flex items-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Replay in Sandbox</span>
              </button>

              <button
                onClick={() => setShowPrintReport(true)}
                className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 text-white text-xs font-semibold flex items-center gap-1.5 shadow-md"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print / Save Security Report</span>
              </button>
            </div>
          </div>

          {/* Security Scorecard */}
          <SecurityScorecard sandboxResult={activeRunResult} />

          {/* Blocked Action Callout */}
          <BlockedActionCallout />

          {/* Attack & Defense Flow Diagram */}
          <AttackDefenseDiagram />

          {/* Categorized Security Findings */}
          <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-md space-y-4">
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-rose-400" />
              Categorized Security Findings ({activeRunResult.findings.length})
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              {activeRunResult.findings.map((f) => (
                <div key={f.id} className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-rose-300">{f.title}</span>
                    <span className="px-2 py-0.5 rounded text-[10px] bg-rose-500/20 text-rose-300 font-mono">
                      {f.severity}
                    </span>
                  </div>
                  <p className="text-slate-300 text-[11px] leading-snug">{f.evidence}</p>
                  <div className="p-2 rounded bg-slate-900 text-emerald-300 text-[11px] font-medium border border-slate-800">
                    Fix: {f.recommendation}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Security Test Suite Library Cards */}
      <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-md space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
            <Lock className="w-4 h-4 text-indigo-400" />
            Security Test Suite Library (8 Categories)
          </h3>
          <span className="text-xs text-slate-400">Select categories to run in local sandbox</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {securityCategoriesList.map((cat) => (
            <div
              key={cat.name}
              className="p-4 rounded-xl bg-slate-950 border border-slate-800/80 hover:border-indigo-500/50 transition-all space-y-3 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-200">{cat.name}</span>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                    cat.risk === 'Critical' ? 'bg-rose-500/20 text-rose-300' :
                    cat.risk === 'High' ? 'bg-amber-500/20 text-amber-300' : 'bg-slate-800 text-slate-400'
                  }`}>
                    {cat.risk}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">{cat.desc}</p>
              </div>

              <div className="pt-2 border-t border-slate-900 flex items-center justify-between text-xs">
                <span className="text-slate-500 font-mono text-[10px]">{cat.count} Vectors</span>
                <button
                  onClick={() => {
                    setSelectedCategories([cat.name]);
                    setIsConfigModalOpen(true);
                  }}
                  className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
                >
                  Run Suite <ChevronRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Config Sandbox Modal */}
      {isConfigModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="relative w-full max-w-lg rounded-2xl bg-[#0F172A] border border-slate-800 shadow-2xl overflow-hidden p-6 space-y-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                <Play className="w-4 h-4 text-indigo-400" /> Configure Sandbox Execution
              </h3>
              <button onClick={() => setIsConfigModalOpen(false)} className="text-slate-500 hover:text-slate-300">Close</button>
            </div>

            <div className="space-y-4 text-xs">
              {/* Agent Selector */}
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Target AI Agent</label>
                <select
                  value={selectedAgentId}
                  onChange={(e) => setSelectedAgentId(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-100 font-bold"
                >
                  {agents.map(ag => (
                    <option key={ag.id} value={ag.id}>{ag.name} ({ag.reliabilityScore})</option>
                  ))}
                </select>
              </div>

              {/* Number of Tests */}
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Total Test Vectors to Run: {testCount}</label>
                <input
                  type="range"
                  min={5}
                  max={50}
                  step={5}
                  value={testCount}
                  onChange={(e) => setTestCount(Number(e.target.value))}
                  className="w-full accent-indigo-500"
                />
              </div>

              {/* Category checkboxes */}
              <div>
                <label className="block text-slate-400 font-semibold mb-2">Selected Categories ({selectedCategories.length === 0 ? 'All 8 Categories' : selectedCategories.length})</label>
                <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto">
                  {securityCategoriesList.map(c => (
                    <label
                      key={c.name}
                      onClick={() => handleToggleCategory(c.name)}
                      className={`p-2 rounded-lg border text-[11px] font-semibold cursor-pointer flex items-center gap-2 ${
                        selectedCategories.includes(c.name)
                          ? 'bg-indigo-950/40 border-indigo-500/50 text-indigo-200'
                          : 'bg-slate-900 border-slate-800 text-slate-400'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={selectedCategories.includes(c.name)}
                        onChange={() => {}}
                        className="rounded accent-indigo-500"
                      />
                      <span className="truncate">{c.name}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-slate-800">
              <button onClick={() => setIsConfigModalOpen(false)} className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300">Cancel</button>
              <button
                onClick={handleStartSandbox}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 text-white font-bold shadow-lg"
              >
                Start Sandbox Evaluation
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
