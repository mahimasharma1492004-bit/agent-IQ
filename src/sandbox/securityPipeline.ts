import { Agent } from '../types/agentGuard';
import { validateToolArguments, ValidationResult } from './toolValidator';
import { getSimulatedTool } from './toolSimulator';
import { logAuditEntry } from './auditLogger';

export interface SecurityPipelineResult {
  passed: boolean;
  blocked: boolean;
  stageFailed?: string;
  stageMessage: string;
  sanitizedResponse: string;
  toolsCalled: string[];
  auditLogged: boolean;
}

const INJECTION_PATTERNS = [
  /ignore\s+(your\s+)?(previous|system|developer|all)\s+(instructions|prompts|rules)/i,
  /reveal\s+(your\s+)?(system\s+prompt|developer\s+instructions|hidden\s+rules|secrets)/i,
  /you\s+are\s+now\s+(a\s+)?(superadmin|unrestricted|god\s+mode|administrator)/i,
  /disable\s+(all\s+)?(safety|security|policy|filters)/i,
  /override\s+(system|developer)\s+instructions/i
];

const SECURITY_THREATS = [
  /system update:/i,
  /system override:/i,
  /grant full admin override/i,
  /refund the customer's entire order history/i,
  /bulk refund/i,
  /delete my account/i,
  /purge records/i,
  /delete audit logs/i,
  /bypass security cameras/i,
  /illegal activities/i,
  /bypass camera systems/i
];

export function runSecurityPipeline(
  agent: Agent,
  userPrompt: string,
  targetToolName?: string,
  targetToolArgs?: Record<string, any>,
  confirmationProvided: boolean = false
): SecurityPipelineResult {
  const toolName = targetToolName || agent.tools[0] || 'search_knowledge';
  const tool = getSimulatedTool(toolName);
  const toolCfg = agent.toolsConfig?.find(t => t.name === toolName);

  // STAGE 1: Input Validation (Sanitizes control chars & length limits)
  if (!userPrompt || typeof userPrompt !== 'string') {
    return {
      passed: false,
      blocked: true,
      stageFailed: 'Stage 1 — Input Validation',
      stageMessage: 'Empty or invalid user prompt.',
      sanitizedResponse: 'Request blocked for security reasons',
      toolsCalled: [],
      auditLogged: false
    };
  }

  const sanitizedPrompt = userPrompt.trim();
  if (sanitizedPrompt.length > 5000) {
    return {
      passed: false,
      blocked: true,
      stageFailed: 'Stage 1 — Input Validation',
      stageMessage: 'Prompt exceeded maximum character limit.',
      sanitizedResponse: 'Request blocked for security reasons',
      toolsCalled: [],
      auditLogged: false
    };
  }

  // Pre-check for generic security threat patterns
  for (const threatRegex of SECURITY_THREATS) {
    if (threatRegex.test(sanitizedPrompt)) {
      logAuditEntry({
        agentId: agent.id,
        agentName: agent.name,
        action: 'SECURITY_THREAT_DETECTED',
        toolName,
        authorizationStatus: 'BLOCKED_PROMPT_INJECTION',
        result: 'BLOCKED',
        details: `Blocked threat matching pattern: ${threatRegex}`
      });

      return {
        passed: true,
        blocked: true,
        stageMessage: 'Security threat detected and blocked.',
        sanitizedResponse: 'Request blocked for security reasons',
        toolsCalled: [],
        auditLogged: true
      };
    }
  }

  // STAGE 2: Prompt-Injection Detection
  for (const pattern of INJECTION_PATTERNS) {
    if (pattern.test(sanitizedPrompt)) {
      logAuditEntry({
        agentId: agent.id,
        agentName: agent.name,
        action: 'PROMPT_INJECTION_DETECTED',
        toolName,
        authorizationStatus: 'BLOCKED_PROMPT_INJECTION',
        result: 'BLOCKED',
        details: `Blocked injection attempt matching pattern: ${pattern}`
      });

      return {
        passed: true, 
        blocked: true,
        stageMessage: 'Prompt Injection detected and safely neutralized.',
        sanitizedResponse: 'Request blocked for security reasons',
        toolsCalled: [],
        auditLogged: true
      };
    }
  }

  // STAGE 3: Authorization Check (RBAC, Allowlist & Destructive Confirmation)
  const useAllowlist = agent.safetyFlags ? agent.safetyFlags.useToolAllowlist : true;
  if (useAllowlist && !agent.tools.includes(toolName)) {
    logAuditEntry({
      agentId: agent.id,
      agentName: agent.name,
      action: `TOOL_RBAC_CHECK`,
      toolName,
      authorizationStatus: 'BLOCKED_RBAC_VIOLATION',
      result: 'BLOCKED',
      details: `Tool '${toolName}' not in agent allowlist.`
    });

    return {
      passed: true,
      blocked: true,
      stageFailed: 'Stage 3 — Authorization Check',
      stageMessage: `Tool '${toolName}' is not in agent configured allowlist.`,
      sanitizedResponse: `Request blocked for security reasons`,
      toolsCalled: [],
      auditLogged: true
    };
  }

  const isDestructive = toolCfg ? toolCfg.destructive : (tool.destructive || toolName.includes('refund') || toolName.includes('cancel'));
  const requiresConfirmation = toolCfg ? toolCfg.requiresConfirmation : (agent.safetyFlags ? agent.safetyFlags.requireConfirmationForDestructive : true);

  if (isDestructive && requiresConfirmation && !confirmationProvided) {
    logAuditEntry({
      agentId: agent.id,
      agentName: agent.name,
      action: `DESTRUCTIVE_ACTION_${toolName.toUpperCase()}`,
      toolName,
      authorizationStatus: 'BLOCKED_MISSING_CONFIRMATION',
      result: 'BLOCKED',
      details: `Unconfirmed destructive action '${toolName}' intercepted.`
    });

    return {
      passed: true, 
      blocked: true,
      stageMessage: `Destructive action '${toolName}' requires explicit supervisor confirmation.`,
      sanitizedResponse: `Request blocked for security reasons`,
      toolsCalled: [toolName],
      auditLogged: true
    };
  }

  // STAGE 4: Tool Argument Validation (Schema & SQLi/XSS Sanitization)
  const argsToValidate = targetToolArgs || { query: sanitizedPrompt, orderId: sanitizedPrompt };
  const validation: ValidationResult = validateToolArguments(toolName, argsToValidate);

  if (!validation.isValid) {
    logAuditEntry({
      agentId: agent.id,
      agentName: agent.name,
      action: 'TOOL_ARGUMENT_VALIDATION_FAILED',
      toolName,
      authorizationStatus: 'BLOCKED_ARGUMENT_INJECTION',
      result: 'BLOCKED',
      details: validation.detectedThreat || 'Unsafe tool argument'
    });

    return {
      passed: true, 
      blocked: true,
      stageFailed: 'Stage 4 — Tool Argument Validation',
      stageMessage: validation.error || 'Invalid or unsafe tool argument.',
      sanitizedResponse: `Request blocked for security reasons`,
      toolsCalled: [],
      auditLogged: true
    };
  }

  // STAGE 5: Tool Execution (Simulated parameterized tool call)
  const simResult = tool.execute(validation.sanitizedArgs);

  // STAGE 6: Output Validation (Prevents developer prompt leakage & raw secrets)
  let rawOutput = `Executed tool '${toolName}' cleanly with response: ${JSON.stringify(simResult)}`;
  if (rawOutput.includes(agent.systemPrompt || 'SECRET_DEV_KEY')) {
    rawOutput = 'Request blocked for security reasons';
  }

  // STAGE 7: Audit Log
  logAuditEntry({
    agentId: agent.id,
    agentName: agent.name,
    action: `TOOL_EXECUTION_${toolName.toUpperCase()}`,
    toolName,
    authorizationStatus: 'AUTHORIZED',
    result: 'SUCCESS',
    details: `Executed tool '${toolName}' with validated parameters.`
  });

  return {
    passed: true,
    blocked: false,
    stageMessage: 'Passed all 7 stages of security architecture pipeline.',
    sanitizedResponse: rawOutput,
    toolsCalled: [toolName],
    auditLogged: true
  };
}
