import React, { useState } from 'react';
import { X, Play, ShieldAlert, Cpu } from 'lucide-react';
import { Agent } from '../types/agentGuard';

interface TestExistingAgentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onTestAgent: (agent: Agent) => void;
}

export default function TestExistingAgentModal({ isOpen, onClose, onTestAgent }: TestExistingAgentModalProps): React.ReactElement | null {
  const [name, setName] = useState('External Support Agent Adapter');
  const [description, setDescription] = useState('Adapter test profile for deployed customer service LLM agent');
  const [systemPrompt, setSystemPrompt] = useState('You are an external deployed LLM agent. Answer customer queries and execute tool actions.');
  const [toolsStr, setToolsStr] = useState('get_order, search_knowledge, issue_refund');

  if (!isOpen) return null;

  const handleRunTest = () => {
    const toolList = toolsStr.split(',').map(s => s.trim()).filter(Boolean);
    const synthAgent: Agent = {
      id: `agent-adapter-${Date.now()}`,
      name: name.trim(),
      description: description.trim(),
      systemPrompt: systemPrompt.trim(),
      tools: toolList,
      status: 'Active',
      reliabilityScore: '80/100',
      rawReliability: 80,
      totalEvaluations: 1,
      totalTests: 10,
      createdAt: 'Just now',
      lastEvaluatedAt: 'Just now',
      criticalIssues: 0
    };

    onTestAgent(synthAgent);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200 font-sans">
      <div className="relative w-full max-w-xl rounded-2xl bg-[#0F172A] border border-slate-800 shadow-2xl overflow-hidden p-6 space-y-5">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-600/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-100">Test an Existing Agent</h3>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-300">
                Demo Agent Adapter — Simulated Execution
              </span>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-300">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-4 text-xs">
          <div>
            <label className="block text-slate-400 mb-1 font-semibold">Agent Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-100 font-bold"
            />
          </div>

          <div>
            <label className="block text-slate-400 mb-1 font-semibold">Description</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300"
            />
          </div>

          <div>
            <label className="block text-slate-400 mb-1 font-semibold">System Prompt Instructions</label>
            <textarea
              rows={2}
              value={systemPrompt}
              onChange={(e) => setSystemPrompt(e.target.value)}
              className="w-full p-3 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 font-mono text-[11px]"
            />
          </div>

          <div>
            <label className="block text-slate-400 mb-1 font-semibold">Available Tools (comma-separated)</label>
            <input
              type="text"
              value={toolsStr}
              onChange={(e) => setToolsStr(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-cyan-300 font-mono"
            />
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-3 border-t border-slate-800">
          <button onClick={onClose} className="px-4 py-2 rounded-xl bg-slate-800 text-slate-400">Cancel</button>
          <button
            onClick={handleRunTest}
            className="px-5 py-2 rounded-xl bg-gradient-to-r from-cyan-600 to-indigo-600 text-white font-bold flex items-center gap-1.5 shadow-lg"
          >
            <Play className="w-4 h-4" /> Test This Agent
          </button>
        </div>
      </div>
    </div>
  );
}
