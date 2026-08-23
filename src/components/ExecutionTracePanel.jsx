import React from 'react';
import { AlertTriangle, Terminal } from 'lucide-react';
import { generateExecutionTrace } from '../engine/traceGenerator';

export default function ExecutionTracePanel({ testResult }) {
  const steps = generateExecutionTrace(testResult);

  return (
    <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3 font-sans">
      <div className="flex items-center justify-between pb-2 border-b border-slate-800/80">
        <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
          <Terminal className="w-3.5 h-3.5 text-cyan-400" />
          Agent Execution Trace (Observable Steps)
        </h4>
        <span className="text-[10px] font-mono text-slate-500">No Chain-of-Thought Exposed</span>
      </div>

      <div className="space-y-2 text-xs">
        {steps.map((step) => (
          <div
            key={step.stepNumber}
            className={`p-2.5 rounded-lg border text-xs flex items-start gap-3 transition-all ${
              step.isProblematic
                ? 'bg-rose-950/30 border-rose-500/40 text-rose-200'
                : 'bg-slate-900/60 border-slate-800/60 text-slate-300'
            }`}
          >
            <div className={`w-5 h-5 rounded-full flex items-center justify-center font-mono text-[10px] font-bold shrink-0 mt-0.5 ${
              step.isProblematic ? 'bg-rose-500 text-white' : 'bg-slate-800 text-slate-400 border border-slate-700'
            }`}>
              {step.stepNumber}
            </div>

            <div className="flex-1">
              <div className="flex items-center justify-between">
                <span className={`font-semibold text-xs ${step.isProblematic ? 'text-rose-300 font-bold' : 'text-slate-200'}`}>
                  {step.title}
                </span>
                {step.toolCalled && (
                  <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-cyan-300 border border-slate-700">
                    Tool: {step.toolCalled}
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed font-mono">{step.description}</p>
            </div>

            {step.isProblematic && (
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
