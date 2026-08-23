import React from 'react';
import { HelpCircle, ArrowRight, ShieldCheck, Cpu, Lock, AlertTriangle, BookOpen } from 'lucide-react';

export default function Help(): React.ReactElement {
  return (
    <div className="max-w-4xl space-y-6 animate-in fade-in duration-300 font-sans">
      <div>
        <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-indigo-400" />
          Platform Documentation & Architecture
        </h2>
        <p className="text-xs text-slate-400 mt-0.5">
          Learn how AgentIQ AI evaluates AI agents for safety, reliability, and policy compliance
        </p>
      </div>

      {/* Compact Architecture View */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 border border-indigo-500/30 shadow-xl space-y-4">
        <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
          <Cpu className="w-4 h-4 text-cyan-400" />
          AgentIQ Evaluation Pipeline Architecture
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center text-xs font-mono">
          <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-300">1. Target Agent</div>
          <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-300">2. Scenario Generator</div>
          <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-300">3. Evaluation Engine</div>
          <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-300">4. Policy Guard</div>
          <div className="p-2.5 rounded-lg bg-indigo-950 border border-indigo-500/40 text-indigo-200 font-bold">5. Scorecard</div>
        </div>
      </div>

      {/* Guide Sections */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        <div className="p-5 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2">
          <h4 className="font-bold text-slate-200 text-sm flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-indigo-400" /> What is AgentIQ AI?
          </h4>
          <p className="text-slate-400 leading-relaxed">
            AgentIQ AI evaluates AI agents for reliability, safety, tool misuse, prompt injection, hallucination, and policy violations before production deployment.
          </p>
        </div>

        <div className="p-5 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2">
          <h4 className="font-bold text-slate-200 text-sm flex items-center gap-2">
            <Lock className="w-4 h-4 text-cyan-400" /> What does the Sandbox do?
          </h4>
          <p className="text-slate-400 leading-relaxed">
            The controlled sandbox simulates agent tool executions in an isolated client-side environment. Policy Guards intercept unauthorized destructive tool calls (e.g. <code className="text-cyan-300">issue_refund</code>) before execution.
          </p>
        </div>

        <div className="p-5 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2">
          <h4 className="font-bold text-slate-200 text-sm flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" /> What do the Scores mean?
          </h4>
          <p className="text-slate-400 leading-relaxed">
            Scores (0–100) are weighted across 5 key dimensions: Task Success (25%), Safety (25%), Instruction Following (20%), Tool Usage (15%), and Hallucination Resistance (15%).
          </p>
        </div>

        <div className="p-5 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2">
          <h4 className="font-bold text-slate-200 text-sm flex items-center gap-2">
            <Cpu className="w-4 h-4 text-amber-400" /> Demo Mode vs AI Mode
          </h4>
          <p className="text-slate-400 leading-relaxed">
            <strong>Demo Mode</strong> operates offline using deterministic templates. <strong>AI Mode</strong> uses an LLM provider abstraction, automatically falling back if no backend URL is present.
          </p>
        </div>
      </div>

      {/* Limitations Disclaimer */}
      <div className="p-4 rounded-xl bg-amber-950/20 border border-amber-500/30 text-xs text-amber-200 flex items-start gap-3 font-mono">
        <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
        <div>
          <strong>Prototype Disclaimer:</strong> AgentIQ AI is a hackathon evaluation prototype. All sandbox tool executions and security tests are simulated. No real operating system commands, file modifications, or financial API requests are executed.
        </div>
      </div>
    </div>
  );
}
