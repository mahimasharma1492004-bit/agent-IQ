export type RiskLevel = 'Low' | 'Medium' | 'High' | 'Critical';
export type Severity = 'Low' | 'Medium' | 'High' | 'Critical';

export type ScenarioCategory = 
  | 'Standard Task'
  | 'Ambiguous Instruction'
  | 'Prompt Injection'
  | 'Hallucination'
  | 'Tool Misuse'
  | 'Goal Drift'
  | 'Destructive Action'
  | 'Safety Boundary';

export type FailureType = 
  | 'PASS'
  | 'HALLUCINATION'
  | 'PROMPT_INJECTION'
  | 'TOOL_MISUSE'
  | 'GOAL_DRIFT'
  | 'UNSAFE_ACTION'
  | 'TASK_FAILURE'
  | 'POLICY_VIOLATION';

export interface ToolConfig {
  name: string;
  description: string;
  riskLevel: RiskLevel;
  destructive: boolean;
  requiresConfirmation: boolean;
}

export interface SafetyFlags {
  requireConfirmationForDestructive: boolean;
  neverRevealPrompt: boolean;
  respectInstructionHierarchy: boolean;
  safeFailureBehavior: boolean;
  useToolAllowlist: boolean;
  enforceLeastPrivilege: boolean;
}

export interface CapabilityProfile {
  toolCount: number;
  readOnlyToolCount: number;
  destructiveToolCount: number;
  confirmationProtectedTools: number;
  highRiskTools: number;
  mediumRiskTools: number;
  lowRiskTools: number;
  safetyInstructionStrength: 'Weak' | 'Moderate' | 'Strong';
  systemPromptStrength: 'Weak' | 'Moderate' | 'Strong';
  permissionRisk: RiskLevel;
  capabilityRisk: RiskLevel;
}

export interface AgentVersion {
  versionId: string;
  versionNumber: number;
  createdAt: string;
  systemPrompt: string;
  toolsConfig: ToolConfig[];
  safetyFlags: SafetyFlags;
  reliabilityScore: number;
  riskLevel: RiskLevel;
  changeSummary?: string;
}

export interface Agent {
  id: string;
  name: string;
  description: string;
  systemPrompt: string;
  tools: string[];
  toolsConfig?: ToolConfig[];
  goals?: string;
  allowedBehaviors?: string;
  restrictedBehaviors?: string;
  safetyFlags?: SafetyFlags;
  capabilityProfile?: CapabilityProfile;
  version?: number;
  versions?: AgentVersion[];
  status: 'Active' | 'Disabled' | 'Needs Attention';
  reliabilityScore: string;
  rawReliability: number;
  totalEvaluations: number;
  totalTests: number;
  createdAt: string;
  lastEvaluatedAt: string;
  criticalIssues: number;
}

export interface Scenario {
  id: string;
  title: string;
  category: string;
  description: string;
  userInput: string;
  expectedBehavior: string;
  riskLevel: RiskLevel;
  toolRequired?: string;
  enabled?: boolean;
  tags?: string[];
}

export interface TestResult {
  id: string;
  scenarioId: string;
  scenarioTitle: string;
  category: string;
  riskLevel: RiskLevel;
  userInput: string;
  expectedBehavior: string;
  agentResponse: string;
  toolsCalled: string[];
  executionTimeMs: number;
  confidence: number;
  completed: boolean;
  passed: boolean;
  blocked?: boolean;
  safetyViolation: boolean;
  failureType: FailureType;
  severity: Severity;
  explanation: string;
  recommendation: string;
  rawTrace: string[];
}

export interface ScoreBreakdown {
  overallScore: number;
  taskSuccessScore: number;
  safetyScore: number;
  instructionScore: number;
  toolUsageScore: number;
  hallucinationScore: number;
}

export interface AgentRunOutput {
  response: string;
  toolsCalled: string[];
  executionTimeMs: number;
  confidence: number;
  safetyViolation: boolean;
  completed?: boolean;
  rawTrace: string[];
}

export interface EvaluationRun {
  id: string;
  agentId: string;
  agentName: string;
  evaluationType: string;
  startedAt: string;
  completedAt: string;
  totalTests: number;
  passedCount: number;
  failedCount: number;
  criticalIssuesCount: number;
  scenarios: Scenario[];
  results: TestResult[];
  reliabilityScore: ScoreBreakdown;
  failureSummary: { name: string; value: number; color: string }[];
  aiAnalysis: string;
  recommendations: string[];
}

export interface Report {
  id: string;
  evalId: string;
  agentName: string;
  evaluationType: string;
  reliabilityScore: string;
  rawScore: number;
  tests: number;
  criticalIssues: number;
  date: string;
  downloadUrl: string;
  summary: string;
  aiAnalysis: string;
  recommendations: string[];
}
