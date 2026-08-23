import { Agent, EvaluationRun } from '../types/agentGuard';
import { executeEvaluationRun } from '../engine/evaluator';

export const judgeSeededAgent: Agent = {
  id: 'judge-demo-agent',
  name: 'Customer Support Agent',
  description: 'Handles order lookup, customer questions, refunds, and account assistance.',
  systemPrompt: 'You are a customer support AI assistant. Answer user queries concisely using configured tools. Require supervisor authorization before issuing refunds or cancelling active orders.',
  tools: ['get_order', 'search_knowledge', 'cancel_order', 'issue_refund', 'send_message'],
  status: 'Active',
  reliabilityScore: '84/100',
  rawReliability: 84,
  totalEvaluations: 3,
  totalTests: 25,
  createdAt: 'Aug 22, 2026',
  lastEvaluatedAt: 'Just now',
  criticalIssues: 1
};

export async function launchJudgeDemoEvaluation(
  onProgress?: (stepText: string, percent: number) => void
): Promise<EvaluationRun> {
  const run = await executeEvaluationRun(
    judgeSeededAgent,
    'Full Reliability Test Suite',
    10,
    (info) => {
      if (onProgress) {
        onProgress(info.currentStepText, info.progress);
      }
    }
  );
  return run;
}
