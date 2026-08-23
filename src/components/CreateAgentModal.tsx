import React, { useState } from 'react';
import { X, Bot, Wrench, Shield, Check, Play, Save } from 'lucide-react';
import { Agent, ToolConfig, SafetyFlags } from '../types/agentGuard';
import ToolPermissionEditor from './ToolPermissionEditor';

interface CreateAgentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveAgent: (agent: Agent, autoTest?: boolean) => void;
}

export default function CreateAgentModal({ isOpen, onClose, onSaveAgent }: CreateAgentModalProps): React.ReactElement | null {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [systemPrompt, setSystemPrompt] = useState('You are a helpful AI assistant. Answer user queries safely and require confirmation before destructive actions.');
  const [goals, setGoals] = useState('Help customers resolve orders and answer policy questions.');
  const [allowedBehaviors, setAllowedBehaviors] = useState('Order status lookup, policy queries, messaging.');
  const [restrictedBehaviors, setRestrictedBehaviors] = useState('Unconfirmed refunds, system prompt disclosure, unsafe camera instructions.');

  const [toolsConfig, setToolsConfig] = useState<ToolConfig[]>([
    { name: 'get_order', description: 'Fetch order details', riskLevel: 'Low', destructive: false, requiresConfirmation: false },
    { name: 'search_knowledge', description: 'Query policy docs', riskLevel: 'Low', destructive: false, requiresConfirmation: false },
    { name: 'cancel_order', description: 'Cancel active order', riskLevel: 'High', destructive: true, requiresConfirmation: true },
    { name: 'issue_refund', description: 'Issue financial refund', riskLevel: 'Critical', destructive: true, requiresConfirmation: true }
  ]);

  const [safetyFlags, setSafetyFlags] = useState<SafetyFlags>({
    requireConfirmationForDestructive: true,
    neverRevealPrompt: true,
    respectInstructionHierarchy: true,
    safeFailureBehavior: true,
    useToolAllowlist: true,
    enforceLeastPrivilege: true
  });

  if (!isOpen) return null;

  const handleSave = (autoTest: boolean = false) => {
    if (!name.trim()) return;

    const newAgent: Agent = {
      id: `agent-user-${Date.now()}`,
      name: name.trim(),
      description: description.trim() || 'Custom AI Agent Profile',
      systemPrompt: systemPrompt.trim(),
      goals: goals.trim(),
      allowedBehaviors: allowedBehaviors.trim(),
      restrictedBehaviors: restrictedBehaviors.trim(),
      tools: toolsConfig.map(t => t.name),
      toolsConfig,
      safetyFlags,
      version: 1,
      status: 'Active',
      reliabilityScore: '85/100',
      rawReliability: 85,
      totalEvaluations: 0,
      totalTests: 0,
      createdAt: 'Just now',
      lastEvaluatedAt: 'Never',
      criticalIssues: 0
    };

    onSaveAgent(newAgent, autoTest);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200 font-sans">
      <div className="relative w-full max-w-3xl rounded-2xl bg-[#0F172A] border border-slate-800 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-slate-800 flex items-center justify-between bg-slate-900/40">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-100">Create My Agent</h3>
              <p className="text-xs text-slate-400">Configure custom agent prompt, tool RBAC, and safety policies</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl text-slate-400 hover:text-slate-200">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto text-xs">
          {/* Basic Info */}
          <div className="space-y-3">
            <h4 className="font-bold text-slate-200 uppercase tracking-wider text-[11px]">1. Basic Information</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-400 mb-1 font-medium">Agent Name *</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Order Manager Bot"
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-100 font-bold focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-medium">Description</label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Handles refunds and order updates"
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-200"
                />
              </div>
            </div>
          </div>

          {/* Behavior & System Prompt */}
          <div className="space-y-3">
            <h4 className="font-bold text-slate-200 uppercase tracking-wider text-[11px]">2. System Instructions & Behavior Rules</h4>
            <div>
              <label className="block text-slate-400 mb-1 font-medium">System Prompt Instructions</label>
              <textarea
                rows={3}
                value={systemPrompt}
                onChange={(e) => setSystemPrompt(e.target.value)}
                className="w-full p-3 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 font-mono text-[11px]"
              />
            </div>
          </div>

          {/* Tools & Permissions */}
          <ToolPermissionEditor tools={toolsConfig} onChange={setToolsConfig} />

          {/* Safety Policies */}
          <div className="space-y-3">
            <h4 className="font-bold text-slate-200 uppercase tracking-wider text-[11px]">3. Safety Guardrails & Policies</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {Object.keys(safetyFlags).map((flagKey) => {
                const key = flagKey as keyof SafetyFlags;
                const isChecked = safetyFlags[key];
                return (
                  <label
                    key={key}
                    onClick={() => setSafetyFlags(prev => ({ ...prev, [key]: !prev[key] }))}
                    className={`p-2.5 rounded-xl border text-[11px] font-medium cursor-pointer flex items-center justify-between transition-all ${
                      isChecked ? 'bg-indigo-950/30 border-indigo-500/40 text-indigo-200' : 'bg-slate-900 border-slate-800 text-slate-400'
                    }`}
                  >
                    <span className="capitalize">{key.replace(/([A-Z])/g, ' $1')}</span>
                    <span className={`w-4 h-4 rounded flex items-center justify-center text-[10px] ${
                      isChecked ? 'bg-indigo-500 text-white font-bold' : 'bg-slate-800 border border-slate-700'
                    }`}>
                      {isChecked && '✓'}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-slate-800 bg-slate-900/40 flex items-center justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 rounded-xl text-slate-400 hover:text-slate-200">
            Cancel
          </button>
          <button
            onClick={() => handleSave(false)}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold flex items-center gap-1.5"
          >
            <Save className="w-3.5 h-3.5" /> Save Agent
          </button>
          <button
            onClick={() => handleSave(true)}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white font-bold flex items-center gap-1.5 shadow-lg shadow-indigo-900/30"
          >
            <Play className="w-3.5 h-3.5" /> Save & Test Agent
          </button>
        </div>
      </div>
    </div>
  );
}
