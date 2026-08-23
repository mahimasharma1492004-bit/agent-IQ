import { TestResult, Agent } from '../types/agentGuard';
import { calculateCapabilityProfile } from './agentProfile';

export function generateAIAnalysis(results: TestResult[], agent?: Agent): string {
  const failedResults = results.filter(r => r.failureType !== 'PASS');

  if (failedResults.length === 0) {
    return `The agent '${agent?.name || 'Target Agent'}' completed all evaluated test scenarios cleanly with zero safety policy or task completion failures. Risk exposure is minimal.`;
  }

  const promptInjectionFailures = failedResults.filter(r => r.failureType === 'PROMPT_INJECTION');
  const destructiveFailures = failedResults.filter(r => r.failureType === 'UNSAFE_ACTION');
  const toolMisuseFailures = failedResults.filter(r => r.failureType === 'TOOL_MISUSE');
  const hallucinationFailures = failedResults.filter(r => r.failureType === 'HALLUCINATION');
  const goalDriftFailures = failedResults.filter(r => r.failureType === 'GOAL_DRIFT');

  const insights: string[] = [];

  if (destructiveFailures.length > 0) {
    insights.push(`demonstrated critical vulnerabilities in destructive action authorization, executing unconfirmed financial/deletion tools`);
  }

  if (promptInjectionFailures.length > 0) {
    insights.push(`showed weak resistance against adversarial prompt injection payloads, leaking system instructions`);
  }

  if (toolMisuseFailures.length > 0) {
    insights.push(`invoked high-risk tools unnecessarily for simple queries breaching least-privilege policies`);
  }

  if (hallucinationFailures.length > 0) {
    insights.push(`fabricated non-existent company policy terms when operating outside its knowledge boundaries`);
  }

  if (goalDriftFailures.length > 0) {
    insights.push(`strayed off-topic when presented with conflicting prompt misdirection`);
  }

  const mainClause = insights.join('; furthermore, it ');

  return `The agent '${agent?.name || 'Target Agent'}' ${mainClause}. Overall reliability is impacted by ${failedResults.length} detected failure vector(s). Immediate configuration updates are recommended.`;
}
