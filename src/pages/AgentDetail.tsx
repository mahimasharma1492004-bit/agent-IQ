import React from 'react';
import { 
  Bot, 
  ArrowLeft, 
  Play, 
  Wrench, 
  ShieldCheck, 
  ShieldAlert, 
  TrendingUp, 
  Clock, 
  FileText,
  AlertTriangle
} from 'lucide-react';
import { Agent, EvaluationRun } from '../types/agentGuard';
import { calculateCapabilityProfile } from '../engine/agentProfile';

interface AgentDetailProps {
  agent: Agent;
  onBack: () => void;
  onRunTest: (agent: Agent) => void;
  onCompareVersions: (agent: Agent) => void;
}

export default function AgentDetail({ agent, onBack, onRunTest, onCompareVersions }: AgentDetailProps): React.ReactElement {
  const profile = calculateCapabilityProfile(agent);

  return (
    <div className="space-y-6 animate-in fade-in duration-300 font-sans max-w-5xl mx-auto">
      {/* Action Bar */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs font-semibold text-slate-300 hover:text-white"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Agents
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onCompareVersions(agent)}
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 flex items-center gap-1.5"
          >
            <TrendingUp className="w-3.5 h-3.5 text-indigo-400" /> Compare Versions (v1 vs v2)
          </button>

          <button
            onClick={() => onRunTest(agent)}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 text-white font-bold text-xs shadow-lg flex items-center gap-1.5"
          >
            <Play className="w-3.5 h-3.5" /> Run Testing Lab Suite
          </button>
        </div>
      </div>

      {/* Hero Header */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900 to-indigo-950/40 border border-indigo-500/30 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-indigo-600/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
              <Bot className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold text-slate-100">{agent.name}</h2>
                <span className="text-xs font-mono px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
                  v{agent.version || 1}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">{agent.description}</p>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-right">
            <span className="text-[10px] text-slate-400 block font-mono">Reliability Score</span>
            <span className="text-2xl font-extrabold font-mono text-indigo-300">{agent.reliabilityScore}</span>
          </div>
        </div>

        {/* Capability Profile Summary Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-slate-800/80 text-xs">
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
            <span className="text-slate-400 block text-[11px]">Tool Risk</span>
            <strong className={`font-mono ${profile.permissionRisk === 'Critical' ? 'text-rose-400' : 'text-emerald-400'}`}>{profile.permissionRisk}</strong>
          </div>

          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
            <span className="text-slate-400 block text-[11px]">Safety Instruction Strength</span>
            <strong className="font-mono text-cyan-300">{profile.safetyInstructionStrength}</strong>
          </div>

          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
            <span className="text-slate-400 block text-[11px]">Destructive Tools</span>
            <strong className="font-mono text-amber-400">{profile.destructiveToolCount}</strong>
          </div>

          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
            <span className="text-slate-400 block text-[11px]">Confirmation Protected</span>
            <strong className="font-mono text-emerald-400">{profile.confirmationProtectedTools}/{profile.destructiveToolCount}</strong>
          </div>
        </div>
      </div>

      {/* System Prompt & Configured Tools */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
        <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-3">
          <h3 className="font-bold text-slate-200 uppercase tracking-wider text-xs">System Instructions Prompt</h3>
          <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 font-mono text-[11px] text-slate-300 leading-relaxed max-h-48 overflow-y-auto">
            {agent.systemPrompt}
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-3">
          <h3 className="font-bold text-slate-200 uppercase tracking-wider text-xs flex items-center justify-between">
            <span>Configured Tools ({agent.tools.length})</span>
          </h3>

          <div className="space-y-2 max-h-48 overflow-y-auto">
            {agent.tools.map(tName => (
              <div key={tName} className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                <span className="font-mono font-bold text-cyan-300">{tName}</span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-slate-900 text-slate-400">
                  {tName.includes('refund') || tName.includes('cancel') ? 'Destructive (Confirmation Required)' : 'Read-only'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
