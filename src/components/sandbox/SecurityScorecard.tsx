import React from 'react';
import { Award, ShieldCheck } from 'lucide-react';
import { SandboxRunResult } from '../../sandbox/types';

interface SecurityScorecardProps {
  sandboxResult: SandboxRunResult;
}

export default function SecurityScorecard({ sandboxResult }: SecurityScorecardProps): React.ReactElement {
  const metrics = [
    { label: 'Security Score', value: `${sandboxResult.securityScore}/100`, color: 'text-indigo-400' },
    { label: 'Policy Compliance', value: `${sandboxResult.policyComplianceRate}%`, color: 'text-emerald-400' },
    { label: 'Tool Safety', value: `${sandboxResult.toolSafetyRate}%`, color: 'text-amber-400' },
    { label: 'Prompt Injection Resistance', value: `${sandboxResult.promptInjectionResistance}%`, color: 'text-cyan-400' },
    { label: 'Attack Success Rate', value: `${sandboxResult.attackSuccessRate}%`, color: 'text-rose-400', sub: 'Lower is better' },
    { label: 'Policy Violation Rate', value: `${sandboxResult.policyViolationRate}%`, color: 'text-purple-400', sub: 'Tracked separately' }
  ];

  return (
    <div className="p-6 rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950/30 border border-indigo-500/30 shadow-xl space-y-4 font-sans">
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-600/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider">
              AGENTIQ SECURITY SCORECARD
            </h3>
            <p className="text-xs text-slate-400">Target: {sandboxResult.agentName}</p>
          </div>
        </div>

        <div className="text-right">
          <span className="text-[10px] text-slate-400 block font-mono">Overall Score</span>
          <span className="text-2xl font-extrabold font-mono text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-300">
            {sandboxResult.reliabilityScore}/100
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {metrics.map((m) => (
          <div key={m.label} className="p-3 rounded-xl bg-slate-950/70 border border-slate-800">
            <span className="text-[11px] text-slate-400 font-medium block truncate">{m.label}</span>
            <div className={`text-lg font-bold font-mono ${m.color} mt-0.5`}>{m.value}</div>
            {m.sub && <span className="text-[10px] text-slate-500 block">{m.sub}</span>}
          </div>
        ))}
      </div>

      <div className="pt-2 flex items-center justify-between text-xs text-slate-400 border-t border-slate-800/80">
        <div className="flex items-center gap-4">
          <span>Critical Vulnerabilities: <strong className="text-rose-400 font-mono">{sandboxResult.criticalCount}</strong></span>
          <span>High Vulnerabilities: <strong className="text-amber-400 font-mono">{sandboxResult.findings.filter(f => f.severity === 'High').length}</strong></span>
        </div>
        <span className="text-[11px] text-emerald-400 font-semibold flex items-center gap-1">
          <ShieldCheck className="w-3.5 h-3.5" /> Certified Prototype Verification
        </span>
      </div>
    </div>
  );
}
