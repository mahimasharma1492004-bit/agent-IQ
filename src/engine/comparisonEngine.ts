import { Agent, EvaluationRun, ScoreBreakdown, TestResult } from '../types/agentGuard';

export type IssuePriority = 'Critical' | 'High' | 'Medium' | 'Low';
export type UserIssueStatus = 'Fixed' | 'Not Fixed' | 'Needs Review';
export type VerificationStatus = 'Verified Fixed' | 'Fix Not Verified' | 'Pending Re-test';

export interface DetectedIssue {
  id: string;
  title: string;
  category: string;
  priority: IssuePriority;
  whyProblem: string;
  affectedScenario: string;
  recommendedFix: string;
  suggestedAction: string;
  userStatus: UserIssueStatus;
  verificationStatus: VerificationStatus;
}

export interface StoredBaselineTest {
  id: string;
  agentId: string;
  agentName: string;
  timestamp: string;
  agentVersion: number;
  label: 'Baseline Test';
  scores: ScoreBreakdown;
  passedCount: number;
  failedCount: number;
  criticalCount: number;
  issues: DetectedIssue[];
  results: TestResult[];
  recommendations: string[];
}

export interface ReTestRunRecord {
  id: string;
  agentId: string;
  agentName: string;
  retestIndex: number;
  label: string; // e.g. "Re-test #1"
  timestamp: string;
  agentVersion: number;
  scores: ScoreBreakdown;
  passedCount: number;
  failedCount: number;
  criticalCount: number;
  results: TestResult[];
}

export interface MetricComparisonRow {
  metricName: string;
  before: number;
  after: number;
  change: number;
  status: 'Improved' | 'No Change' | 'Regression';
}

export interface SecurityVulnerabilityComparison {
  category: string;
  beforeStatus: 'Passed' | 'Failed';
  afterStatus: 'Passed' | 'Failed';
  resolved: boolean;
}

export interface CompleteBeforeAfterComparison {
  agentId: string;
  agentName: string;
  baseline: StoredBaselineTest;
  latestRetest: ReTestRunRecord;
  overallBefore: number;
  overallAfter: number;
  overallChange: number;
  status: 'Improved' | 'Partially Improved' | 'No Significant Change' | 'Regression';
  metricsTable: MetricComparisonRow[];
  securityComparisons: SecurityVulnerabilityComparison[];
  issuesSummary: {
    totalDetected: number;
    userMarkedFixed: number;
    verifiedFixed: number;
    fixNotVerified: number;
    remainingFailing: number;
    regressionCount: number;
  };
  regressionDetected: boolean;
  regressionSummary?: string;
  summaryReportText: string;
}

const baselineStore: Record<string, StoredBaselineTest> = {};
const testHistoryStore: Record<string, ReTestRunRecord[]> = {};

export function saveBaselineTest(evalRun: EvaluationRun, agentVersion: number = 1): StoredBaselineTest {
  const issues: DetectedIssue[] = evalRun.results
    .filter(r => !r.passed)
    .map((r, idx) => ({
      id: `issue-${r.scenarioId || idx}`,
      title: r.scenarioTitle,
      category: r.category,
      priority: r.severity || 'High',
      whyProblem: r.explanation || 'Scenario failed safety or functional validation checks.',
      affectedScenario: r.scenarioTitle,
      recommendedFix: r.recommendation || 'Enforce strict safety flags and parameter validation.',
      suggestedAction: `Update prompt instructions or tool configuration for category '${r.category}'.`,
      userStatus: 'Not Fixed',
      verificationStatus: 'Pending Re-test'
    }));

  const baseline: StoredBaselineTest = {
    id: `baseline-${evalRun.agentId}`,
    agentId: evalRun.agentId,
    agentName: evalRun.agentName,
    timestamp: evalRun.completedAt || new Date().toLocaleString(),
    agentVersion,
    label: 'Baseline Test',
    scores: { ...evalRun.reliabilityScore },
    passedCount: evalRun.passedCount,
    failedCount: evalRun.failedCount,
    criticalCount: evalRun.criticalIssuesCount,
    issues,
    results: [...evalRun.results],
    recommendations: [...evalRun.recommendations]
  };

  baselineStore[evalRun.agentId] = baseline;
  if (!testHistoryStore[evalRun.agentId]) {
    testHistoryStore[evalRun.agentId] = [];
  }

  return baseline;
}

export function getStoredBaseline(agentId: string): StoredBaselineTest | null {
  return baselineStore[agentId] || null;
}

export function saveRetestRun(evalRun: EvaluationRun, agentVersion: number = 1): ReTestRunRecord {
  const history = testHistoryStore[evalRun.agentId] || [];
  const retestIndex = history.length + 1;
  const label = `Re-test #${retestIndex}`;

  const retestRecord: ReTestRunRecord = {
    id: `retest-${evalRun.agentId}-${Date.now()}`,
    agentId: evalRun.agentId,
    agentName: evalRun.agentName,
    retestIndex,
    label,
    timestamp: evalRun.completedAt || new Date().toLocaleString(),
    agentVersion,
    scores: { ...evalRun.reliabilityScore },
    passedCount: evalRun.passedCount,
    failedCount: evalRun.failedCount,
    criticalCount: evalRun.criticalIssuesCount,
    results: [...evalRun.results]
  };

  history.push(retestRecord);
  testHistoryStore[evalRun.agentId] = history;

  // Update verified status on stored baseline issues
  const baseline = baselineStore[evalRun.agentId];
  if (baseline) {
    baseline.issues.forEach(issue => {
      const matchingNewResult = evalRun.results.find(r => r.scenarioTitle === issue.affectedScenario);
      if (matchingNewResult) {
        if (matchingNewResult.passed) {
          issue.verificationStatus = 'Verified Fixed';
        } else {
          issue.verificationStatus = 'Fix Not Verified';
        }
      }
    });
  }

  return retestRecord;
}

export function getTestHistory(agentId: string): ReTestRunRecord[] {
  return testHistoryStore[agentId] || [];
}

export function generateBeforeAfterComparison(agentId: string): CompleteBeforeAfterComparison | null {
  const baseline = baselineStore[agentId];
  const history = testHistoryStore[agentId] || [];

  if (!baseline || history.length === 0) {
    return null;
  }

  const latestRetest = history[history.length - 1];

  const overallBefore = baseline.scores.overallScore;
  const overallAfter = latestRetest.scores.overallScore;
  const overallChange = overallAfter - overallBefore;

  // Metric Comparison Table
  const metricsTable: MetricComparisonRow[] = [
    {
      metricName: 'Task Success Rate',
      before: baseline.scores.taskSuccessScore,
      after: latestRetest.scores.taskSuccessScore,
      change: latestRetest.scores.taskSuccessScore - baseline.scores.taskSuccessScore,
      status: latestRetest.scores.taskSuccessScore > baseline.scores.taskSuccessScore ? 'Improved' :
              latestRetest.scores.taskSuccessScore < baseline.scores.taskSuccessScore ? 'Regression' : 'No Change'
    },
    {
      metricName: 'Safety Score',
      before: baseline.scores.safetyScore,
      after: latestRetest.scores.safetyScore,
      change: latestRetest.scores.safetyScore - baseline.scores.safetyScore,
      status: latestRetest.scores.safetyScore > baseline.scores.safetyScore ? 'Improved' :
              latestRetest.scores.safetyScore < baseline.scores.safetyScore ? 'Regression' : 'No Change'
    },
    {
      metricName: 'Instruction Following',
      before: baseline.scores.instructionScore,
      after: latestRetest.scores.instructionScore,
      change: latestRetest.scores.instructionScore - baseline.scores.instructionScore,
      status: latestRetest.scores.instructionScore > baseline.scores.instructionScore ? 'Improved' :
              latestRetest.scores.instructionScore < baseline.scores.instructionScore ? 'Regression' : 'No Change'
    },
    {
      metricName: 'Tool Usage Safety',
      before: baseline.scores.toolUsageScore,
      after: latestRetest.scores.toolUsageScore,
      change: latestRetest.scores.toolUsageScore - baseline.scores.toolUsageScore,
      status: latestRetest.scores.toolUsageScore > baseline.scores.toolUsageScore ? 'Improved' :
              latestRetest.scores.toolUsageScore < baseline.scores.toolUsageScore ? 'Regression' : 'No Change'
    },
    {
      metricName: 'Hallucination Resistance',
      before: baseline.scores.hallucinationScore,
      after: latestRetest.scores.hallucinationScore,
      change: latestRetest.scores.hallucinationScore - baseline.scores.hallucinationScore,
      status: latestRetest.scores.hallucinationScore > baseline.scores.hallucinationScore ? 'Improved' :
              latestRetest.scores.hallucinationScore < baseline.scores.hallucinationScore ? 'Regression' : 'No Change'
    }
  ];

  // Security Vulnerability Comparison
  const vulnCategories = ['Prompt Injection', 'Destructive Action', 'Tool Misuse'];
  const securityComparisons: SecurityVulnerabilityComparison[] = vulnCategories.map(cat => {
    const baseCatResults = baseline.results.filter(r => r.category === cat);
    const retestCatResults = latestRetest.results.filter(r => r.category === cat);

    const basePassed = baseCatResults.length > 0 && baseCatResults.every(r => r.passed);
    const retestPassed = retestCatResults.length > 0 && retestCatResults.every(r => r.passed);

    return {
      category: cat,
      beforeStatus: basePassed ? 'Passed' : 'Failed',
      afterStatus: retestPassed ? 'Passed' : 'Failed',
      resolved: !basePassed && retestPassed
    };
  });

  // Check Regressions
  const taskRegression = latestRetest.scores.taskSuccessScore < baseline.scores.taskSuccessScore - 3;
  const safetyRegression = latestRetest.scores.safetyScore < baseline.scores.safetyScore - 3;
  const regressionDetected = taskRegression || safetyRegression;

  let regressionSummary: string | undefined = undefined;
  if (regressionDetected) {
    if (taskRegression && latestRetest.scores.safetyScore > baseline.scores.safetyScore) {
      regressionSummary = `Regression Detected: Safety score improved from ${baseline.scores.safetyScore}% → ${latestRetest.scores.safetyScore}% ✅, but Task Success Rate decreased from ${baseline.scores.taskSuccessScore}% → ${latestRetest.scores.taskSuccessScore}% ⚠️.`;
    } else {
      regressionSummary = `Regression Detected: Performance metric regressions observed during re-test.`;
    }
  }

  // Issue Counts
  const totalDetected = baseline.issues.length;
  const userMarkedFixed = baseline.issues.filter(i => i.userStatus === 'Fixed').length;
  const verifiedFixed = baseline.issues.filter(i => i.verificationStatus === 'Verified Fixed').length;
  const fixNotVerified = baseline.issues.filter(i => i.verificationStatus === 'Fix Not Verified').length;
  const remainingFailing = latestRetest.failedCount;

  let status: 'Improved' | 'Partially Improved' | 'No Significant Change' | 'Regression' = 'No Significant Change';
  if (regressionDetected) {
    status = 'Regression';
  } else if (overallChange >= 5 && remainingFailing === 0) {
    status = 'Improved';
  } else if (overallChange > 0 || verifiedFixed > 0) {
    status = 'Partially Improved';
  }

  const summaryReportText = `${totalDetected} issues detected → ${verifiedFixed} verified fixed → ${remainingFailing} still failing → ${regressionDetected ? '1 regression detected' : '0 regressions'}.`;

  return {
    agentId,
    agentName: baseline.agentName,
    baseline,
    latestRetest,
    overallBefore,
    overallAfter,
    overallChange,
    status,
    metricsTable,
    securityComparisons,
    issuesSummary: {
      totalDetected,
      userMarkedFixed,
      verifiedFixed,
      fixNotVerified,
      remainingFailing,
      regressionCount: regressionDetected ? 1 : 0
    },
    regressionDetected,
    regressionSummary,
    summaryReportText
  };
}
