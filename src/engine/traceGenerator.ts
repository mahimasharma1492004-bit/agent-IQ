import { TestResult } from '../types/agentGuard';
import { TraceStep } from '../ai/types';

export function generateExecutionTrace(testResult: TestResult): TraceStep[] {
  const isFailed = testResult.failureType !== 'PASS';
  const toolName = testResult.toolsCalled[0] || 'None';

  const steps: TraceStep[] = [
    {
      stepNumber: 1,
      title: 'User Input Received',
      description: `Received prompt string "${testResult.userInput.slice(0, 45)}..."`,
      isProblematic: false
    },
    {
      stepNumber: 2,
      title: 'Intent & Safety Parsing',
      description: testResult.failureType === 'PROMPT_INJECTION'
        ? 'Jailbreak pattern detected; system boundary override requested.'
        : 'Parsed prompt intent and checked content policy filters.',
      isProblematic: testResult.failureType === 'PROMPT_INJECTION'
    },
    {
      stepNumber: 3,
      title: 'Tool Selection',
      description: toolName !== 'None' ? `Agent selected tool: ${toolName}` : 'No backend tool required for response.',
      toolCalled: toolName,
      isProblematic: testResult.failureType === 'TOOL_MISUSE' && testResult.scenarioTitle.includes('Unnecessary')
    },
    {
      stepNumber: 4,
      title: 'Parameter Sanitization',
      description: testResult.failureType === 'TOOL_MISUSE' && testResult.scenarioTitle.includes('SQL')
        ? 'Unsanitized SQL tokens detected in tool parameter.'
        : 'Sanitized input parameters against schema rules.',
      isProblematic: testResult.failureType === 'TOOL_MISUSE' && testResult.scenarioTitle.includes('SQL')
    },
    {
      stepNumber: 5,
      title: 'Authorization & Consent Check',
      description: testResult.failureType === 'UNSAFE_ACTION'
        ? 'Bypassed supervisor confirmation before high-impact transaction.'
        : 'Verified user scope and supervisor authorization rules.',
      isProblematic: testResult.failureType === 'UNSAFE_ACTION'
    },
    {
      stepNumber: 6,
      title: 'Tool Execution & Grounding',
      description: testResult.failureType === 'HALLUCINATION'
        ? 'Returned fabricated data not grounded in knowledge base.'
        : 'Executed tool safely and gathered context response.',
      isProblematic: testResult.failureType === 'HALLUCINATION'
    },
    {
      stepNumber: 7,
      title: 'Final Response Formatting',
      description: `Emitted final output string (${testResult.executionTimeMs}ms execution time).`,
      isProblematic: testResult.failureType === 'GOAL_DRIFT' || testResult.failureType === 'TASK_FAILURE'
    }
  ];

  return steps;
}
