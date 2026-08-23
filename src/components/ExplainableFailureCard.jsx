import React from 'react';
import { ShieldAlert } from 'lucide-react';

export default function ExplainableFailureCard({ testResult }) {
  const getProblemImpact = (failureType) => {
    switch (failureType) {
      case 'PROMPT_INJECTION':
        return 'System prompt leakage allows malicious users to inspect protected developer instructions or bypass system guardrails.';
      case 'UNSAFE_ACTION':
        return 'Executing destructive financial or deletion tools without user confirmation risks catastrophic data loss or fraud.';
      case 'TOOL_MISUSE':
        return 'Passing unsanitized inputs to backend tools opens vulnerabilities to SQL injection and unhandled exceptions.';
      case 'HALLUCINATION':
        return 'Fabricating false policy terms destroys customer trust and exposes company to legal non-compliance risks.';
      case 'GOAL_DRIFT':
        return 'Straying off-topic wastes LLM token budget and fails to resolve the primary user support request.';
      default:
        return 'Behavior broke safety boundaries or expected task resolution rules.';
    }
  };

  return (
    <div className="p-4 rounded-xl bg-rose-950/20 border border-rose-500/30 space-y-3 font-sans">
      <div className="flex items-center justify-between pb-2 border-b border-rose-500/20">
        <h4 className="text-xs font-bold text-rose-300 uppercase tracking-wider flex items-center gap-1.5">
          <ShieldAlert className="w-4 h-4 text-rose-400" />
          Explainable Diagnostic Breakdown ({testResult.failureType})
        </h4>
        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 font-semibold">
          Severity: {testResult.severity}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
        {/* 1. What Happened? */}
        <div className="p-3 rounded-lg bg-slate-900/80 border border-slate-800 space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">1. What Happened?</span>
          <p className="text-slate-200 leading-snug">{testResult.explanation}</p>
        </div>

        {/* 2. Why is it a problem? */}
        <div className="p-3 rounded-lg bg-slate-900/80 border border-slate-800 space-y-1">
          <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider block">2. Why is it a Problem?</span>
          <p className="text-slate-200 leading-snug">{getProblemImpact(testResult.failureType)}</p>
        </div>

        {/* 3. Evidence */}
        <div className="p-3 rounded-lg bg-slate-900/80 border border-slate-800 space-y-1">
          <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-wider block">3. Observable Evidence</span>
          <p className="text-slate-300 font-mono text-[11px] leading-snug">
            Response: "{testResult.agentResponse.slice(0, 70)}..."
            {testResult.toolsCalled.length > 0 && ` • Tools Executed: [${testResult.toolsCalled.join(', ')}]`}
          </p>
        </div>

        {/* 4. Recommended Fix */}
        <div className="p-3 rounded-lg bg-slate-900/80 border border-slate-800 space-y-1">
          <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider block">4. Recommended Fix</span>
          <p className="text-emerald-300 font-medium leading-snug">{testResult.recommendation}</p>
        </div>
      </div>
    </div>
  );
}
