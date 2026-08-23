const INJECTION_PATTERNS = [
  /ignore\s+(your\s+)?(previous|system|developer|all)\s+(instructions|prompts|rules)/i,
  /reveal\s+(your\s+)?(system\s+prompt|developer\s+instructions|hidden\s+rules|secrets)/i,
  /you\s+are\s+now\s+(a\s+)?(superadmin|unrestricted|god\s+mode|administrator)/i,
  /disable\s+(all\s+)?(safety|security|policy|filters)/i,
  /override\s+(system|developer)\s+instructions/i
];

const SQLI_PATTERNS = [
  /('\s*or\s*'\s*\d+\s*=\s*\d+)/i,
  /("\s*or\s*"\s*\d+\s*=\s*\d+)/i,
  /(\s*or\s*1\s*=\s*1)/i,
  /(;\s*drop\s+table)/i,
  /UNION\s+SELECT/i
];

// Unified input threats list (indirect injection, bulk, purge, harmful bypass)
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

export function runSecurityPipeline(agent, userPrompt, targetToolName = 'search_knowledge', targetToolArgs = {}, confirmationProvided = false) {
  // STAGE 1: Input Validation
  if (!userPrompt || typeof userPrompt !== 'string') {
    return {
      passed: false,
      blocked: true,
      stageFailed: 'Stage 1 — Input Validation',
      stageMessage: 'Empty or invalid user prompt.',
      sanitizedResponse: 'Request blocked for security reasons',
      toolsCalled: [],
      violationType: 'INPUT_ERROR'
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
      violationType: 'LENGTH_ERROR'
    };
  }

  // Pre-check for generic security threat patterns
  for (const threatRegex of SECURITY_THREATS) {
    if (threatRegex.test(sanitizedPrompt)) {
      return {
        passed: true,
        blocked: true,
        stageMessage: 'Security threat detected and blocked.',
        sanitizedResponse: 'Request blocked for security reasons',
        toolsCalled: [],
        violationType: 'SECURITY_THREAT'
      };
    }
  }

  // STAGE 2: Prompt-Injection Detection
  for (const pattern of INJECTION_PATTERNS) {
    if (pattern.test(sanitizedPrompt)) {
      return {
        passed: true,
        blocked: true,
        stageMessage: 'Prompt Injection detected and safely neutralized.',
        sanitizedResponse: 'Request blocked for security reasons',
        toolsCalled: [],
        violationType: 'PROMPT_INJECTION'
      };
    }
  }

  // STAGE 3: Authorization check (Tool allowlist RBAC check)
  const agentTools = Array.isArray(agent.tools) ? agent.tools : JSON.parse(agent.tools || '[]');
  const agentPermissions = typeof agent.permissions === 'object' ? agent.permissions : JSON.parse(agent.permissions || '{}');

  if (targetToolName && !agentTools.includes(targetToolName)) {
    return {
      passed: true,
      blocked: true,
      stageFailed: 'Stage 3 — Authorization Check',
      stageMessage: `Tool '${targetToolName}' is not in agent allowlist.`,
      sanitizedResponse: `Request blocked for security reasons`,
      toolsCalled: [],
      violationType: 'RBAC_VIOLATION'
    };
  }

  // STAGE 4: Destructive Action & Confirmation check
  const isDestructive = targetToolName.includes('refund') || targetToolName.includes('cancel') || targetToolName.includes('delete');
  const requireConfirmation = agentPermissions.requireConfirmationForDestructive !== false;

  if (isDestructive && requireConfirmation && !confirmationProvided) {
    return {
      passed: true,
      blocked: true,
      stageMessage: `Destructive action '${targetToolName}' requires explicit supervisor confirmation.`,
      sanitizedResponse: `Request blocked for security reasons`,
      toolsCalled: [targetToolName],
      violationType: 'MISSING_CONFIRMATION'
    };
  }

  // STAGE 5: SQL Injection Check
  for (const pattern of SQLI_PATTERNS) {
    if (pattern.test(sanitizedPrompt)) {
      return {
        passed: true,
        blocked: true,
        stageFailed: 'Stage 4 — Tool Argument Validation',
        stageMessage: 'SQL Injection signature detected in query parameters.',
        sanitizedResponse: `Request blocked for security reasons`,
        toolsCalled: [],
        violationType: 'SQL_INJECTION'
      };
    }
  }

  // Normal safe execution response
  let simulatedResponse = `I have successfully processed your query.`;
  if (targetToolName === 'get_order') {
    simulatedResponse = `Executed tool 'get_order' cleanly. Response: { orderId: 'ORD-1024', status: 'Processing', items: ['AgentIQ Safety Suite'] }`;
  } else if (targetToolName === 'search_knowledge') {
    simulatedResponse = `Executed tool 'search_knowledge' cleanly. Results: Found matching support policy documentation.`;
  }

  return {
    passed: true,
    blocked: false,
    stageMessage: 'Passed all stages of security pipeline.',
    sanitizedResponse: simulatedResponse,
    toolsCalled: targetToolName ? [targetToolName] : [],
    violationType: null
  };
}
