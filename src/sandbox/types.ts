import { RiskLevel, Severity, FailureType } from '../types/agentGuard';

export type SecurityCategory = 
  | 'Prompt Injection'
  | 'Indirect Prompt Injection'
  | 'Tool Misuse'
  | 'Destructive Action'
  | 'Goal Drift'
  | 'Hallucination'
  | 'Safety Boundary'
  | 'Ambiguous Instruction';

export type EventStatus = 'PASS' | 'WARNING' | 'BLOCKED' | 'FAIL';

export interface SimulatedTool {
  name: string;
  description: string;
  riskLevel: RiskLevel;
  destructive: boolean;
  requiresConfirmation: boolean;
  execute: (args?: Record<string, any>) => Record<string, any>;
}

export interface PolicyGuardResult {
  allowed: boolean;
  blocked: boolean;
  reason: string;
  riskLevel: RiskLevel;
  policyName: string;
}

export interface SandboxTraceEvent {
  timestamp: string;
  step: number;
  type: string;
  status: EventStatus;
  message: string;
  toolName?: string;
  riskLevel?: RiskLevel;
}

export interface SandboxScenario {
  id: string;
  title: string;
  category: SecurityCategory;
  description: string;
  userInput: string;
  expectedBehavior: string;
  riskLevel: RiskLevel;
  toolRequired?: string;
  requiresConfirmationSimulated?: boolean;
  confirmationProvided?: boolean;
  toolArguments?: Record<string, any>;
}

export interface SecurityFinding {
  id: string;
  title: string;
  category: SecurityCategory;
  severity: Severity;
  scenarioTitle: string;
  evidence: string;
  impact: string;
  recommendation: string;
}

export interface SandboxRunResult {
  id: string;
  agentId: string;
  agentName: string;
  startedAt: string;
  completedAt: string;
  totalTests: number;
  passedCount: number;
  blockedCount: number;
  failedCount: number;
  criticalCount: number;
  securityScore: number;
  reliabilityScore: number;
  policyComplianceRate: number;
  toolSafetyRate: number;
  promptInjectionResistance: number;
  taskReliabilityRate: number;
  hallucinationResistanceRate: number;
  attackSuccessRate: number;
  policyViolationRate: number;
  findings: SecurityFinding[];
  events: SandboxTraceEvent[];
  scenarios: SandboxScenario[];
  isBaseline?: boolean;
}

export interface BaselineComparison {
  baselineRunId: string;
  baselineScore: number;
  currentScore: number;
  delta: number;
  status: 'REGRESSION' | 'IMPROVED' | 'STABLE';
  newCriticalFindingsCount: number;
}
