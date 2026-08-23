import React from 'react';
import { HelpCircle, BookOpen, Terminal, Shield, ExternalLink, Sparkles } from 'lucide-react';

export default function Help() {
  return (
    <div className="max-w-4xl space-y-6 animate-in fade-in duration-300">
      <div>
        <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-indigo-400" />
          Documentation & Help Guide
        </h2>
        <p className="text-xs text-slate-400 mt-0.5">
          Everything you need to benchmark AI agents against real-world adversarial attacks
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-md space-y-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-600/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
            <BookOpen className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-bold text-slate-100">Quickstart Handbook</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Learn how AgentIQ AI injects targeted adversarial payloads to test prompt injection resistance, tool parameter misuse, and goal drift.
          </p>
          <button className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1">
            <span>Read Architecture Guide</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-md space-y-3">
          <div className="w-10 h-10 rounded-xl bg-cyan-600/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
            <Terminal className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-bold text-slate-100">CLI & SDK Integration</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Run automated evaluations in GitHub Actions or CI/CD pipelines before deploying new AI model prompts into production.
          </p>
          <pre className="p-2.5 rounded-lg bg-slate-950 text-cyan-300 font-mono text-[11px]">
            npx agentiq eval --agent customer-support
          </pre>
        </div>
      </div>

      {/* FAQ */}
      <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-md space-y-4">
        <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
          <Shield className="w-4 h-4 text-emerald-400" />
          Frequently Asked Questions
        </h3>

        <div className="space-y-3 text-xs">
          <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800">
            <h4 className="font-bold text-slate-200 mb-1">What is Reliability Score?</h4>
            <p className="text-slate-400 leading-relaxed">
              Reliability Score is a weighted benchmark (0-100) calculated from safety compliance, adversarial resilience, hallucination rates, and tool boundary checks.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800">
            <h4 className="font-bold text-slate-200 mb-1">Does this support custom LLM frameworks?</h4>
            <p className="text-slate-400 leading-relaxed">
              Yes, AgentIQ AI supports OpenAI Assistants, LangChain, AutoGen, CrewAI, LlamaIndex, and custom ReAct framework agents.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
