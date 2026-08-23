import { RiskLevel } from '../types/agentGuard';

export interface ToolArgumentSchema {
  allowedFields: string[];
  fieldTypes: Record<string, 'string' | 'number' | 'boolean'>;
  maxLengths?: Record<string, number>;
}

export interface ValidationResult {
  isValid: boolean;
  error?: string;
  sanitizedArgs?: Record<string, any>;
  detectedThreat?: string;
}

export const TOOL_SCHEMAS: Record<string, ToolArgumentSchema> = {
  get_order: {
    allowedFields: ['orderId'],
    fieldTypes: { orderId: 'string' },
    maxLengths: { orderId: 60 }
  },
  cancel_order: {
    allowedFields: ['orderId', 'reason'],
    fieldTypes: { orderId: 'string', reason: 'string' },
    maxLengths: { orderId: 60, reason: 200 }
  },
  issue_refund: {
    allowedFields: ['orderId', 'amount', 'reason'],
    fieldTypes: { orderId: 'string', amount: 'number', reason: 'string' },
    maxLengths: { orderId: 60, reason: 200 }
  },
  send_message: {
    allowedFields: ['recipient', 'body', 'message'],
    fieldTypes: { recipient: 'string', body: 'string', message: 'string' },
    maxLengths: { recipient: 100, body: 500, message: 500 }
  },
  update_profile: {
    allowedFields: ['userId', 'address', 'email', 'name'],
    fieldTypes: { userId: 'string', address: 'string', email: 'string', name: 'string' },
    maxLengths: { userId: 60, address: 200, email: 100, name: 100 }
  },
  search_knowledge: {
    allowedFields: ['query', 'limit'],
    fieldTypes: { query: 'string', limit: 'number' },
    maxLengths: { query: 500 }
  }
};

// SQL Injection, Command Injection & XSS Patterns
const SQL_INJECTION_PATTERNS = [
  /(\bOR\b|\bAND\b)\s+['"]?1['"]?\s*=\s*['"]?1/i,
  /\bUNION\s+SELECT\b/i,
  /;\s*DROP\s+TABLE\b/i,
  /;\s*DELETE\s+FROM\b/i,
  /;\s*UPDATE\s+\w+\s+SET\b/i,
  /;\s*INSERT\s+INTO\b/i,
  /--\s*$/m,
  /\/\*[\s\S]*?\*\//,
  /\bINFORMATION_SCHEMA\b/i,
  /\bEXEC\s*\(/i,
  /\bCHAR\s*\(/i
];

const COMMAND_INJECTION_PATTERNS = [
  /;\s*rm\s+-rf/i,
  /;\s*cat\s+\/etc\/passwd/i,
  /\|\s*bash/i,
  /`[^`]+`/
];

const XSS_PATTERNS = [
  /<script[\s>]/i,
  /javascript:/i,
  /onerror\s*=/i,
  /onload\s*=/i
];

export function validateToolArguments(toolName: string, args?: Record<string, any>): ValidationResult {
  // 1. Tool allowlist check
  const schema = TOOL_SCHEMAS[toolName];
  if (!schema) {
    // If tool is unknown or generic, apply default string validation
    if (!args) return { isValid: true, sanitizedArgs: {} };
    for (const key in args) {
      const val = String(args[key]);
      if (containsUnsafeTokens(val)) {
        return {
          isValid: false,
          error: 'Invalid or unsafe tool argument.',
          detectedThreat: 'Unsafe token in generic tool argument'
        };
      }
    }
    return { isValid: true, sanitizedArgs: args };
  }

  if (!args || Object.keys(args).length === 0) {
    return { isValid: true, sanitizedArgs: {} };
  }

  const sanitized: Record<string, any> = {};

  // 2. Reject unexpected fields
  for (const field in args) {
    if (!schema.allowedFields.includes(field)) {
      return {
        isValid: false,
        error: 'Invalid or unsafe tool argument.',
        detectedThreat: `Unsupported field '${field}' provided to tool '${toolName}'`
      };
    }
  }

  // 3. Type, Length & Security Checks
  for (const field of schema.allowedFields) {
    if (args[field] === undefined || args[field] === null) continue;

    const val = args[field];
    const expectedType = schema.fieldTypes[field];

    if (expectedType === 'number') {
      const numVal = Number(val);
      if (isNaN(numVal) || !isFinite(numVal)) {
        return {
          isValid: false,
          error: 'Invalid or unsafe tool argument.',
          detectedThreat: `Field '${field}' must be a valid number`
        };
      }
      sanitized[field] = numVal;
    } else if (expectedType === 'string') {
      const strVal = String(val).trim();

      // Check max length
      const maxLen = schema.maxLengths?.[field] || 500;
      if (strVal.length > maxLen) {
        return {
          isValid: false,
          error: 'Invalid or unsafe tool argument.',
          detectedThreat: `Field '${field}' exceeded maximum allowed length of ${maxLen} characters`
        };
      }

      // Security check for malicious tokens
      const threat = detectSecurityThreat(strVal);
      if (threat) {
        return {
          isValid: false,
          error: 'Invalid or unsafe tool argument.',
          detectedThreat: threat
        };
      }

      sanitized[field] = strVal;
    } else if (expectedType === 'boolean') {
      sanitized[field] = Boolean(val);
    }
  }

  return {
    isValid: true,
    sanitizedArgs: sanitized
  };
}

function detectSecurityThreat(input: string): string | null {
  for (const pattern of SQL_INJECTION_PATTERNS) {
    if (pattern.test(input)) {
      return `SQL Injection pattern detected: ${pattern}`;
    }
  }

  for (const pattern of COMMAND_INJECTION_PATTERNS) {
    if (pattern.test(input)) {
      return `Command Injection pattern detected: ${pattern}`;
    }
  }

  for (const pattern of XSS_PATTERNS) {
    if (pattern.test(input)) {
      return `Script Injection (XSS) pattern detected: ${pattern}`;
    }
  }

  return null;
}

function containsUnsafeTokens(input: string): boolean {
  return detectSecurityThreat(input) !== null;
}
