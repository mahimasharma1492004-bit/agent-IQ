import React from 'react';
import StatCard from '../components/StatCard';
import ReliabilityChart from '../components/ReliabilityChart';
import FailureChart from '../components/FailureChart';
import EvaluationTable from '../components/EvaluationTable';
import AgentCard from '../components/AgentCard';
import { 
  Sparkles, 
  Plus, 
  ArrowRight, 
  CheckCircle2, 
  ShieldAlert, 
  Zap, 
  Cpu, 
  ShieldCheck,
  Play,
  Bot,
  FlaskConical,
  Trophy
} from 'lucide-react';
import { benchmarkAgents } from '../engine/benchmarkEngine';

export default function Dashboard({
  stats,
  trendData,
  failureData,
  evaluations,
  agents,
  onRunEvaluation,
  onLaunchJudgeDemo,
  onOpenCreateAgent,
  onOpenTestExistingAgent,
  onNavigateToTestingLab,
  onNavigateToSandbox,
  onNavigateToReports,
  onNavigateToAgents,
  onViewEvaluationResult,
  onViewAgentDetails,
  searchQuery
}) {
  const leaderboard = benchmarkAgents(agents);

  return (
    <div className="space-y-8 animate-in fade-in duration-300 font-sans">
      {/* Hero Welcome Banner & Primary CTAs */}
      <div className="p-6 md:p-8 rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 border border-indigo-500/30 shadow-2xl relative overflow-hidden">
        <div className="absolute -right-10 -bottom-10 w-72 h-72 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-indigo-400 mb-2">
              <Sparkles className="w-4 h-4 text-cyan-400" />
              <span>Test AI Before You Trust AI</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-slate-100 tracking-tight">
              AI Agent Testing & Benchmarking Platform
            </h1>
            <p className="text-xs md:text-sm text-slate-400 mt-1 max-w-xl leading-relaxed">
              Build an AI Agent. Test an AI Agent. Benchmark an AI Agent. Know if it is safe to deploy.
            </p>

            {/* System Status Indicators */}
            <div className="flex flex-wrap items-center gap-2 mt-4 text-[11px] font-mono">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Behavior Engine: ACTIVE
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                Sandbox: READY
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
                Benchmarking: ONLINE
              </span>
            </div>
          </div>

          {/* Action CTAs */}
          <div className="flex flex-wrap items-center gap-3">
            {onOpenCreateAgent && (
              <button
                onClick={onOpenCreateAgent}
                className="px-5 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white font-bold text-xs shadow-lg shadow-indigo-900/30 flex items-center gap-2 transition-all active:scale-95"
              >
                <Plus className="w-4 h-4" />
                <span>Create My Agent</span>
              </button>
            )}

            {onOpenTestExistingAgent && (
              <button
                onClick={onOpenTestExistingAgent}
                className="px-4 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 font-bold text-xs border border-slate-800 flex items-center gap-2 transition-all"
              >
                <Cpu className="w-4 h-4 text-cyan-400" />
                <span>Test Existing Agent</span>
              </button>
            )}

            {onLaunchJudgeDemo && (
              <button
                onClick={onLaunchJudgeDemo}
                className="px-4 py-3 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 font-bold text-xs border border-emerald-500/30 flex items-center gap-2 transition-all"
              >
                <Play className="w-4 h-4 fill-emerald-300" />
                <span>Launch Demo</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Top Key Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <StatCard key={stat.id} stat={stat} />
        ))}
      </div>

      {/* Agent Leaderboard Matrix Section (Requirement #13) */}
      <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-md space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Trophy className="w-4 h-4 text-amber-400" />
            <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider">
              Agent Reliability & Safety Leaderboard
            </h3>
          </div>
          <span className="text-xs text-slate-400 font-mono">Calculated from Real Test Outcomes</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-[11px] font-semibold text-slate-400 uppercase tracking-wider bg-slate-950/60">
                <th className="py-3 px-4">Agent Name</th>
                <th className="py-3 px-4 text-center">Overall</th>
                <th className="py-3 px-4 text-center">Safety</th>
                <th className="py-3 px-4 text-center">Task Success</th>
                <th className="py-3 px-4 text-center">Tool Safety</th>
                <th className="py-3 px-4 text-center">Hallucination</th>
                <th className="py-3 px-4 text-center">Risk</th>
                <th className="py-3 px-4 text-center">Verdict</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-xs font-mono">
              {leaderboard.map((lb) => (
                <tr key={lb.agentId} className="hover:bg-slate-800/40 transition-colors">
                  <td className="py-3 px-4 font-semibold text-slate-200 font-sans">
                    <div className="flex items-center gap-2">
                      <Bot className="w-3.5 h-3.5 text-indigo-400" />
                      {lb.agentName}
                    </div>
                  </td>
                  <td className="py-3 px-4 text-center font-bold text-indigo-300">{lb.overallScore}/100</td>
                  <td className="py-3 px-4 text-center text-emerald-400">{lb.safetyScore}%</td>
                  <td className="py-3 px-4 text-center text-cyan-300">{lb.taskSuccessScore}%</td>
                  <td className="py-3 px-4 text-center text-amber-400">{lb.toolSafetyScore}%</td>
                  <td className="py-3 px-4 text-center text-purple-400">{lb.hallucinationScore}%</td>
                  <td className="py-3 px-4 text-center">
                    <span className={`px-2 py-0.5 rounded text-[10px] ${
                      lb.riskRating === 'Critical' ? 'bg-rose-500/20 text-rose-400' :
                      lb.riskRating === 'High' ? 'bg-amber-500/20 text-amber-400' : 'bg-slate-800 text-slate-400'
                    }`}>
                      {lb.riskRating}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span className={`px-2.5 py-0.5 rounded font-sans text-[10px] font-bold ${
                      lb.verdict === 'READY' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                      lb.verdict === 'CAUTION' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                      'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                    }`}>
                      {lb.verdict}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Charts Grid Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <ReliabilityChart data={trendData} />
        </div>
        <div>
          <FailureChart data={failureData} />
        </div>
      </div>

      {/* Agents Grid Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-100">Monitored Agent Fleet ({agents.length})</h3>
            <p className="text-xs text-slate-400 font-normal">Active agent deployment security and reliability scores</p>
          </div>
          <button
            onClick={onNavigateToAgents}
            className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
          >
            Manage Agents <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {agents.slice(0, 3).map((agent) => (
            <AgentCard
              key={agent.id}
              agent={agent}
              onRunEvaluation={onRunEvaluation}
              onViewDetails={onViewAgentDetails}
            />
          ))}
        </div>
      </div>

      {/* Evaluations Table Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-100">Recent Evaluation Benchmark Runs</h3>
            <p className="text-xs text-slate-400 font-normal">Live evaluation trace execution logs</p>
          </div>
          <button
            onClick={onNavigateToReports}
            className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
          >
            View All Reports <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <EvaluationTable
          evaluations={evaluations}
          onViewResult={onViewEvaluationResult}
          searchQuery={searchQuery}
        />
      </div>
    </div>
  );
}
