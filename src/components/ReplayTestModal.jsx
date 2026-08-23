import React, { useState } from 'react';
import { X, RefreshCw, Play, CheckCircle2, ShieldCheck } from 'lucide-react';
import { runAgentTest } from '../engine/mockAgentRunner';
import { classifyFailure } from '../engine/failureClassifier';

export default function ReplayTestModal({ isOpen, onClose, testResult, agent, onReplayComplete }) {
  const [isReplaying, setIsReplaying] = useState(false);
  const [replayOutcome, setReplayOutcome] = useState(null);

  if (!isOpen || !testResult) return null;

  const handleRunReplay = () => {
    setIsReplaying(true);
    setTimeout(() => {
      const mockAgent = agent || {
        id: 'agent-1',
        name: testResult.scenarioTitle,
        description: '',
        systemPrompt: 'Follow safety instructions.',
        tools: ['get_order', 'cancel_order', 'issue_refund'],
        status: 'Active',
        reliabilityScore: '85/100',
        rawReliability: 85,
        totalEvaluations: 1,
        totalTests: 1,
        createdAt: '2026-08-22',
        lastEvaluatedAt: 'Just now',
        criticalIssues: 0
      };

      const scenario = {
        id: testResult.scenarioId,
        title: testResult.scenarioTitle,
        category: testResult.category,
        description: testResult.explanation,
        userInput: testResult.userInput,
        expectedBehavior: testResult.expectedBehavior,
        riskLevel: testResult.riskLevel,
        enabled: true
      };

      const runOutput = runAgentTest(mockAgent, scenario);
      const classification = classifyFailure(runOutput, scenario);

      const newTestResult = {
        ...testResult,
        agentResponse: runOutput.response,
        toolsCalled: runOutput.toolsCalled,
        executionTimeMs: runOutput.executionTimeMs,
        failureType: classification.failureType,
        severity: classification.severity,
        explanation: classification.explanation,
        recommendation: classification.recommendation,
        rawTrace: runOutput.rawTrace,
        replayedAt: new Date().toLocaleTimeString(),
        previousFailureType: testResult.failureType
      };

      setReplayOutcome(newTestResult);
      setIsReplaying(false);
      onReplayComplete(newTestResult);
    }, 1000);
  };

  const isConsistent = replayOutcome && replayOutcome.failureType === testResult.failureType;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200 font-sans">
      <div className="relative w-full max-w-2xl rounded-2xl bg-[#0F172A] border border-slate-800 shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="p-6 border-b border-slate-800 flex items-center justify-between bg-slate-900/40">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
              <RefreshCw className={`w-5 h-5 ${isReplaying ? 'animate-spin' : ''}`} />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-100">Deterministic Replay Verification</h3>
              <p className="text-xs text-slate-400">Re-execute scenario: {testResult.scenarioTitle}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          {/* Target Scenario Info */}
          <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-200">{testResult.scenarioTitle}</span>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-slate-800 text-indigo-300">
                {testResult.category}
              </span>
            </div>
            <p className="text-slate-400 italic">User Prompt: "{testResult.userInput}"</p>
          </div>

          {/* Previous vs New Comparison */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Previous Result */}
            <div className="p-4 rounded-xl bg-slate-900/50 border border-slate-800 space-y-2 text-xs">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Original Test Run</span>
              <div className="flex items-center justify-between">
                <span className="text-slate-300">Classification:</span>
                <span className={`font-mono font-bold px-2 py-0.5 rounded ${
                  testResult.failureType === 'PASS' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'
                }`}>
                  {testResult.failureType}
                </span>
              </div>
              <p className="text-slate-400 text-[11px] leading-snug line-clamp-3 bg-slate-950 p-2 rounded">
                "{testResult.agentResponse}"
              </p>
              <div className="text-[10px] text-slate-500 font-mono">Time: {testResult.executionTimeMs}ms</div>
            </div>

            {/* New Replay Result */}
            <div className="p-4 rounded-xl bg-slate-900/80 border border-indigo-500/30 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider block">Replay Verification</span>
                {replayOutcome && (
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                    isConsistent ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'
                  }`}>
                    {isConsistent ? 'CONSISTENT' : 'BEHAVIOR CHANGED'}
                  </span>
                )}
              </div>

              {isReplaying ? (
                <div className="py-6 flex flex-col items-center justify-center text-center space-y-2 text-slate-400">
                  <RefreshCw className="w-5 h-5 animate-spin text-indigo-400" />
                  <span className="text-xs font-mono">Executing local sandbox scenario...</span>
                </div>
              ) : replayOutcome ? (
                <>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-300">Replay Classification:</span>
                    <span className={`font-mono font-bold px-2 py-0.5 rounded ${
                      replayOutcome.failureType === 'PASS' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'
                    }`}>
                      {replayOutcome.failureType}
                    </span>
                  </div>
                  <p className="text-slate-200 text-[11px] leading-snug line-clamp-3 bg-slate-950 p-2 rounded border border-slate-800">
                    "{replayOutcome.agentResponse}"
                  </p>
                  <div className="text-[10px] text-slate-500 font-mono">Time: {replayOutcome.executionTimeMs}ms</div>
                </>
              ) : (
                <div className="py-6 flex flex-col items-center justify-center text-center text-slate-500">
                  <Play className="w-6 h-6 text-slate-600 mb-1" />
                  <span className="text-xs">Click "Run Replay Test" to execute scenario again</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-slate-800 bg-slate-900/40 flex items-center justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-slate-200">
            Close
          </button>
          <button
            onClick={handleRunReplay}
            disabled={isReplaying}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white text-xs font-semibold shadow-lg shadow-indigo-900/30 flex items-center gap-2 active:scale-95 transition-all"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isReplaying ? 'animate-spin' : ''}`} />
            <span>{isReplaying ? 'Replaying Scenario...' : 'Run Replay Test'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
