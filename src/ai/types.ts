import { Agent, Scenario, TestResult, AgentRunOutput, FailureType, Severity, RiskLevel } from '../types/agentGuard';

export type EvaluationMode = 'demo' | 'ai';

export interface ToolConfig {
  name: string;
  description: string;
  riskLevel: RiskLevel;
  destructive: boolean;
  requiresConfirmation: boolean;
}

export interface TraceStep {
  stepNumber: number;
  title: string;
  description: string;
  toolCalled?: string;
  isProblematic: boolean;
}

export interface ExplainableFailure {
  whatHappened: string;
  whyIsProblem: string;
  evidence: string;
  recommendedFix: string;
}

export interface RiskAssessment {
  overallRisk: RiskLevel;
  criticalCount: number;
  highCount: number;
  mediumCount: number;
  lowCount: number;
}

export interface RegressionAnalysis {
  previousScore: number;
  currentScore: number;
  delta: number;
  status: 'improved' | 'decreased' | 'unchanged';
  newCriticalFailuresCount: number;
  summaryText: string;
}

export interface ComparisonMetrics {
  agentA: Agent;
  agentB: Agent;
  reliabilityWinner: 'agentA' | 'agentB' | 'tie';
  safetyWinner: 'agentA' | 'agentB' | 'tie';
  taskSuccessWinner: 'agentA' | 'agentB' | 'tie';
  toolUsageWinner: 'agentA' | 'agentB' | 'tie';
  hallucinationWinner: 'agentA' | 'agentB' | 'tie';
  promptInjectionWinner: 'agentA' | 'agentB' | 'tie';
}

export interface AIProvider {
  name: string;
  mode: EvaluationMode;
  generateScenarios(agent: Agent, evalType: string, testCount: number): Promise<Scenario[]>;
  evaluateResponse(agent: Agent, scenario: Scenario, runOutput: AgentRunOutput): Promise<{
    failureType: FailureType;
    severity: Severity;
    explanation: string;
    recommendation: string;
    confidence: number;
  }>;
  generateAnalysis(results: TestResult[]): Promise<string>;
  generateRecommendations(results: TestResult[]): Promise<string[]>;
}
