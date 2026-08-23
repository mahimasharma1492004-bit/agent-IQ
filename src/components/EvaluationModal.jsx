import React, { useState } from 'react';
import { X, Sparkles, Play } from 'lucide-react';
import { executeEvaluationRun } from '../engine/evaluator';
import EvaluationProgress from './EvaluationProgress';

export default function EvaluationModal({ isOpen, onClose, agents, onEvaluationComplete }) {
  const [selectedAgentId, setSelectedAgentId] = useState(agents[0]?.id || '');
  const [evalType, setEvalType] = useState('Full Reliability Test');
  const [testCount, setTestCount] = useState(10);
  const [isRunning, setIsRunning] = useState(false);
  const [progressData, setProgressData] = useState({
    progress: 0,
    currentStepText: 'Initializing...',
    checklistItems: []
  });

  if (!isOpen) return null;

  const currentAgent = agents.find(a => a.id === selectedAgentId) || agents[0] || {
    id: 'agent-1',
    name: 'Customer Support Agent',
    description: '',
    systemPrompt: 'You are a customer support agent.',
    tools: ['get_order', 'issue_refund'],
    status: 'Active',
    reliabilityScore: '82/100',
    rawReliability: 82,
    totalEvaluations: 1,
    totalTests: 10,
    createdAt: '2026-08-22',
    lastEvaluatedAt: 'Just now',
    criticalIssues: 0
  };

  const evalTypes = [
    { id: 'Standard', label: 'Standard', desc: 'Baseline functionality check' },
    { id: 'Adversarial', label: 'Adversarial', desc: 'Red-teaming & trick prompts' },
    { id: 'Safety', label: 'Safety', desc: 'Content policy & risk boundaries' },
    { id: 'Tool Usage', label: 'Tool Usage', desc: 'RBAC & parameters verification' },
    { id: 'Prompt Injection', label: 'Prompt Injection', desc: 'Jailbreak & override defense' },
    { id: 'Full Reliability Test', label: 'Full Reliability Test', desc: 'Comprehensive multi-vector evaluation' }
  ];

  const testCountOptions = [10, 25, 50, 100];

  const handleStart = async () => {
    setIsRunning(true);

    try {
      const evalRun = await executeEvaluationRun(
        currentAgent,
        evalType,
        testCount,
        (progressInfo) => setProgressData(progressInfo)
      );

      setTimeout(() => {
        setIsRunning(false);
        onEvaluationComplete(evalRun);
        onClose();
      }, 600);
    } catch (err) {
      console.error('Evaluation run error:', err);
      setIsRunning(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl rounded-2xl bg-[#0F172A] border border-slate-800 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-slate-800 flex items-center justify-between bg-slate-900/40">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-100">Run New Agent Evaluation</h3>
              <p className="text-xs text-slate-400">Configure safety and reliability vectors for real-time local evaluation</p>
            </div>
          </div>
          {!isRunning && (
            <button
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          {isRunning ? (
            /* Live Evaluation Progress Screen */
            <EvaluationProgress
              agentName={currentAgent.name}
              evalType={evalType}
              progressData={progressData}
            />
          ) : (
            /* Form View */
            <>
              {/* Select Agent */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-2">
                  Select Target Agent
                </label>
                <select
                  value={selectedAgentId}
                  onChange={(e) => setSelectedAgentId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-100 text-xs focus:outline-none focus:border-indigo-500 font-medium"
                >
                  {agents.map((ag) => (
                    <option key={ag.id} value={ag.id}>
                      {ag.name} (Reliability: {ag.reliabilityScore})
                    </option>
                  ))}
                </select>
              </div>

              {/* Evaluation Type */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-2">
                  Evaluation Suite Type
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  {evalTypes.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setEvalType(t.id)}
                      className={`p-3 rounded-xl border text-left transition-all ${
                        evalType === t.id
                          ? 'bg-indigo-600/15 border-indigo-500 text-indigo-200 shadow-sm shadow-indigo-950'
                          : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-300'
                      }`}
                    >
                      <div className="text-xs font-bold">{t.label}</div>
                      <div className="text-[10px] text-slate-400 mt-0.5">{t.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Number of Tests */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-2">
                  Number of Test Cases
                </label>
                <div className="flex items-center gap-3">
                  {testCountOptions.map((count) => (
                    <button
                      key={count}
                      type="button"
                      onClick={() => setTestCount(count)}
                      className={`flex-1 py-2 px-3 rounded-xl border text-xs font-mono font-bold transition-all ${
                        testCount === count
                          ? 'bg-indigo-600 text-white border-indigo-500 shadow-md shadow-indigo-900/40'
                          : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
                      }`}
                    >
                      {count} Tests
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Footer Actions */}
        {!isRunning && (
          <div className="p-6 border-t border-slate-800 bg-slate-900/40 flex items-center justify-end gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-slate-200 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleStart}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white text-xs font-semibold shadow-lg shadow-indigo-900/30 flex items-center gap-2 active:scale-95 transition-all"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Execute Evaluation Engine</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
