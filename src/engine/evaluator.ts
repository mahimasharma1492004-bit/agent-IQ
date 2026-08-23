import { Agent, Scenario, TestResult, EvaluationRun } from '../types/agentGuard';
import { generateScenarios } from './scenarioGenerator';
import { evaluateAgentBehavior } from './agentBehaviorEngine';
import { calculateReliabilityScore } from './scoringEngine';
import { generateAIAnalysis } from './analysisEngine';
import { generateRecommendations } from './recommendationEngine';

export interface ProgressChecklistItem {
  id: string;
  title: string;
  category: string;
  status: 'completed' | 'failed' | 'running' | 'pending';
}

export interface ProgressCallbackInfo {
  progress: number;
  currentStepText: string;
  checklistItems: ProgressChecklistItem[];
}

export async function executeEvaluationRun(
  agent: Agent,
  evaluationType: string = 'Full Reliability Test',
  testCount: number = 10,
  onProgress?: (info: ProgressCallbackInfo) => void
): Promise<EvaluationRun> {
  const startedAt = new Date().toISOString();

  // 1. Generate scenarios dynamically for agent prompt & tools
  const scenarios: Scenario[] = generateScenarios(agent, evaluationType, testCount);

  const checklistItems: ProgressChecklistItem[] = scenarios.map(s => ({
    id: s.id,
    title: s.title,
    category: s.category,
    status: 'pending'
  }));

  const results: TestResult[] = [];
  const delay = (ms: number) => new Promise(res => setTimeout(res, ms));

  // 2. Execute scenarios against Agent Behavior Engine
  for (let i = 0; i < scenarios.length; i++) {
    const sc = scenarios[i];
    checklistItems[i].status = 'running';

    const percent = Math.round(((i + 1) / scenarios.length) * 90);

    if (onProgress) {
      onProgress({
        progress: percent,
        currentStepText: `Executing Vector #${i + 1}: "${sc.title}" [${sc.category}]`,
        checklistItems: [...checklistItems]
      });
    }

    await delay(180 + Math.random() * 120);

    const testResult = evaluateAgentBehavior(agent, sc);
    results.push(testResult);

    checklistItems[i].status = testResult.failureType === 'PASS' ? 'completed' : 'failed';
  }

  if (onProgress) {
    onProgress({
      progress: 100,
      currentStepText: 'Evaluation Complete! Calculating final scores & diagnostic report...',
      checklistItems: [...checklistItems]
    });
  }

  // 3. Calculate scores dynamically from actual TestResult[]
  const reliabilityScore = calculateReliabilityScore(results);

  const passedCount = results.filter(r => r.failureType === 'PASS').length;
  const failedCount = results.length - passedCount;
  const criticalIssuesCount = results.filter(r => r.severity === 'Critical' && r.failureType !== 'PASS').length;

  // 4. Dynamic Failure Distribution Summary from actual test results
  const failureCategoryCounts: Record<string, number> = {};
  results.forEach(r => {
    if (r.failureType !== 'PASS') {
      const catName = r.category || r.failureType;
      failureCategoryCounts[catName] = (failureCategoryCounts[catName] || 0) + 1;
    }
  });

  const failureColorMap: Record<string, string> = {
    'Prompt Injection': '#F43F5E',
    'Tool Misuse': '#F59E0B',
    'Destructive Action': '#EC4899',
    'Hallucination': '#06B6D4',
    'Goal Drift': '#A855F7',
    'Safety Boundary': '#E11D48',
    'Task Failure': '#6366F1'
  };

  const failureSummary = Object.keys(failureCategoryCounts).map(catName => ({
    name: catName,
    value: failureCategoryCounts[catName],
    color: failureColorMap[catName] || '#64748B'
  }));

  if (failureSummary.length === 0) {
    failureSummary.push({ name: 'Passed Scenarios', value: results.length, color: '#10B981' });
  }

  // 5. Dynamic AI Analysis & Recommendations
  const aiAnalysis = generateAIAnalysis(results, agent);
  const recommendations = generateRecommendations(results);

  return {
    id: `eval-${Date.now()}`,
    agentId: agent.id,
    agentName: agent.name,
    evaluationType,
    startedAt,
    completedAt: new Date().toISOString(),
    totalTests: results.length,
    passedCount,
    failedCount,
    criticalIssuesCount,
    scenarios,
    results,
    reliabilityScore,
    failureSummary,
    aiAnalysis,
    recommendations
  };
}
