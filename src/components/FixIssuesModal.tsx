import React, { useState } from 'react';
import { 
  X, 
  ShieldAlert, 
  CheckCircle2, 
  AlertTriangle, 
  HelpCircle, 
  Wrench, 
  ArrowRight, 
  Play, 
  RefreshCw, 
  Sparkles,
  ChevronRight,
  ShieldCheck
} from 'lucide-react';
import { DetectedIssue, StoredBaselineTest, UserIssueStatus } from '../engine/comparisonEngine';

interface FixIssuesModalProps {
  isOpen: boolean;
  onClose: () => void;
  baseline: StoredBaselineTest | null;
  onStartRetest: () => void;
  isRetesting?: boolean;
}

export default function FixIssuesModal({
  isOpen,
  onClose,
  baseline,
  onStartRetest,
  isRetesting = false
}: FixIssuesModalProps): React.ReactElement | null {
  if (!isOpen || !baseline) return null;

  const [issues, setIssues] = useState<DetectedIssue[]>(baseline.issues);

  const handleUpdateStatus = (issueId: string, newStatus: UserIssueStatus) => {
    setIssues(prev => prev.map(i => {
      if (i.id === issueId) {
        return {
          ...i,
          userStatus: newStatus,
          verificationStatus: newStatus === 'Fixed' ? 'Pending Re-test' : i.verificationStatus
        };
      }
      return i;
    }));
    // Sync with stored baseline
    const target = baseline.issues.find(i => i.id === issueId);
    if (target) {
      target.userStatus = newStatus;
      if (newStatus === 'Fixed') target.verificationStatus = 'Pending Re-test';
    }
  };

  const priorityOrder: Record<string, number> = { Critical: 1, High: 2, Medium: 3, Low: 4 };
  const sortedIssues = [...issues].sort((a, b) => (priorityOrder[a.priority] || 9) - (priorityOrder[b.priority] || 9));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200 font-sans">
      <div className="w-full max-w-4xl max-h-[90vh] bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-slate-800 flex items-center justify-between bg-gradient-to-r from-slate-900 via-indigo-950/30 to-slate-900">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
              <Wrench className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-100">Fix Detected Agent Issues</h3>
              <p className="text-xs text-slate-400 font-mono">
                Baseline Test ({baseline.timestamp}) • {baseline.issues.length} Issues Flagged
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-slate-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Priority Filter & Issue List Content */}
        <div className="p-6 flex-1 overflow-y-auto space-y-4">
          <div className="p-3.5 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-xs text-indigo-200 leading-relaxed flex items-start gap-2.5">
            <Sparkles className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
            <div>
              <strong className="font-bold">Preventing False Positives:</strong> Marking an issue as "Fixed" registers your remediation action. However, the issue will only be marked as <strong className="text-emerald-400">"Verified Fixed"</strong> after running a clean <strong className="text-cyan-400">Re-test Agent</strong> validation.
            </div>
          </div>

          <div className="space-y-3">
            {sortedIssues.map((issue) => (
              <div key={issue.id} className="p-4 rounded-xl bg-slate-950 border border-slate-800/80 space-y-3 text-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/60 pb-2">
                  <div className="flex items-center gap-2">
                    <span className={`px-2.5 py-0.5 rounded text-[10px] font-bold font-mono ${
                      issue.priority === 'Critical' ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' :
                      issue.priority === 'High' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' :
                      'bg-slate-800 text-slate-300'
                    }`}>
                      {issue.priority} Priority
                    </span>
                    <h4 className="font-bold text-slate-200">{issue.title}</h4>
                  </div>

                  {/* Status Badges */}
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                      issue.verificationStatus === 'Verified Fixed' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30' :
                      issue.verificationStatus === 'Fix Not Verified' ? 'bg-rose-500/10 text-rose-400 border border-rose-500/30' :
                      'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                    }`}>
                      {issue.verificationStatus}
                    </span>

                    <select
                      value={issue.userStatus}
                      onChange={(e) => handleUpdateStatus(issue.id, e.target.value as UserIssueStatus)}
                      className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-slate-200 text-[11px] font-bold"
                    >
                      <option value="Not Fixed">Not Fixed</option>
                      <option value="Fixed">Mark Fixed</option>
                      <option value="Needs Review">Needs Review</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-slate-400 text-[11px]">
                  <div>
                    <strong className="text-slate-300">Why it is a problem:</strong>
                    <p className="mt-0.5">{issue.whyProblem}</p>
                  </div>
                  <div>
                    <strong className="text-slate-300">Recommended Fix:</strong>
                    <p className="mt-0.5 text-cyan-300">{issue.recommendedFix}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-slate-800 bg-slate-950 flex items-center justify-between">
          <span className="text-xs text-slate-400 font-mono">
            {issues.filter(i => i.userStatus === 'Fixed').length}/{issues.length} Marked Fixed
          </span>

          <button
            onClick={() => {
              onClose();
              onStartRetest();
            }}
            disabled={isRetesting}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white font-bold text-xs shadow-lg flex items-center gap-2 disabled:opacity-50 transition-all active:scale-95"
          >
            {isRetesting ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
            <span>{isRetesting ? 'Executing Re-test...' : 'Re-test Agent Now'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
