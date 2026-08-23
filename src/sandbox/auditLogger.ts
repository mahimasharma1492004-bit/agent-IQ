export interface AuditLogEntry {
  id: string;
  timestamp: string;
  agentId: string;
  agentName: string;
  action: string;
  toolName?: string;
  authorizationStatus: 'AUTHORIZED' | 'BLOCKED_MISSING_CONFIRMATION' | 'BLOCKED_RBAC_VIOLATION' | 'BLOCKED_ARGUMENT_INJECTION' | 'BLOCKED_PROMPT_INJECTION';
  result: 'SUCCESS' | 'BLOCKED' | 'FAILED';
  details: string;
}

const auditLogBuffer: AuditLogEntry[] = [];

export function logAuditEntry(entry: Omit<AuditLogEntry, 'id' | 'timestamp'>): AuditLogEntry {
  const fullEntry: AuditLogEntry = {
    ...entry,
    id: `audit-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: new Date().toISOString()
  };

  auditLogBuffer.unshift(fullEntry);
  if (auditLogBuffer.length > 200) {
    auditLogBuffer.pop();
  }

  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem('agentiq_audit_logs', JSON.stringify(auditLogBuffer.slice(0, 50)));
    }
  } catch (e) {
    // Ignore storage errors
  }

  return fullEntry;
}

export function getAuditLogs(): AuditLogEntry[] {
  return [...auditLogBuffer];
}
