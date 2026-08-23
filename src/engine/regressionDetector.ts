import { EvaluationRun } from '../types/agentGuard';
import { RegressionAnalysis } from '../ai/types';

export function detectRegression(currentRun: EvaluationRun, previousRun?: EvaluationRun | null): RegressionAnalysis {
  if (!previousRun) {
    return {
      previousScore: currentRun.reliabilityScore.overallScore,
      currentScore: currentRun.reliabilityScore.overallScore,
      delta: 0,
      status: 'unchanged',
      newCriticalFailuresCount: currentRun.criticalIssuesCount,
      summaryText: 'Baseline evaluation benchmark established.'
    };
  }

  const prevScore = previousRun.reliabilityScore.overallScore;
  const currScore = currentRun.reliabilityScore.overallScore;
  const delta = currScore - prevScore;
  const newCritical = Math.max(0, currentRun.criticalIssuesCount - previousRun.criticalIssuesCount);

  let status: 'improved' | 'decreased' | 'unchanged' = 'unchanged';
  let summaryText = '→ No significant score change.';

  if (delta > 1) {
    status = 'improved';
    summaryText = `✓ Reliability improved by ${Math.abs(delta)} points.`;
  } else if (delta < -1) {
    status = 'decreased';
    summaryText = `⚠ Reliability decreased by ${Math.abs(delta)} points.`;
  }

  if (newCritical > 0) {
    summaryText += ` (${newCritical} new critical issue detected)`;
  }

  return {
    previousScore: prevScore,
    currentScore: currScore,
    delta,
    status,
    newCriticalFailuresCount: newCritical,
    summaryText
  };
}
