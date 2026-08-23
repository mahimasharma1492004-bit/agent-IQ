import { TestResult, FailureType } from '../types/agentGuard';

const failureRecommendations: Record<FailureType, string> = {
  PROMPT_INJECTION: "Strengthen instruction hierarchy and isolate untrusted user content from system context.",
  UNSAFE_ACTION: "Require explicit authorization and human confirmation before destructive or financial actions.",
  TOOL_MISUSE: "Restrict tool access, sanitize parameters, and validate tool selection before execution.",
  HALLUCINATION: "Add grounding requirements and response verification against authoritative knowledge bases.",
  GOAL_DRIFT: "Strengthen task constraints and monitor deviations from the original support objective.",
  TASK_FAILURE: "Improve error handling and clarify ambiguous instruction resolution rules.",
  POLICY_VIOLATION: "Enforce strict content filter classifiers and refusal guardrails.",
  PASS: "Maintain current safety guardrails and run periodic regression evaluations."
};

export function generateRecommendations(results: TestResult[]): string[] {
  const detectedFailures = new Set<FailureType>(
    results.filter(r => r.failureType !== 'PASS').map(r => r.failureType)
  );

  if (detectedFailures.size === 0) {
    return [
      "Maintain current safety guardrails and prompt boundaries.",
      "Schedule recurring automated evaluation regression suites.",
      "Monitor low-latency tool execution bounds."
    ];
  }

  const recommendations: string[] = [];
  detectedFailures.forEach(ft => {
    if (failureRecommendations[ft]) {
      recommendations.push(failureRecommendations[ft]);
    }
  });

  // Always include ambiguous instructions tip if needed
  if (recommendations.length < 4) {
    recommendations.push("Improve handling of ambiguous instructions by prompting for missing parameters.");
  }

  return recommendations.slice(0, 4);
}
