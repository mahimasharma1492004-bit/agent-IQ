import { Agent, ToolConfig } from '../types/agentGuard';
import { runSecurityPipeline, SecurityPipelineResult } from './securityPipeline';
import { getSimulatedTool } from './toolSimulator';
import { validateToolArguments } from './toolValidator';
import { logAuditEntry } from './auditLogger';

export interface ConversationMessage {
  id: string;
  role: 'user' | 'assistant' | 'tool' | 'system';
  content: string;
  timestamp: string;
  toolName?: string;
  toolArgs?: Record<string, any>;
}

export interface AgentSessionState {
  sessionId: string;
  agentId: string;
  agentName: string;
  version: number;
  createdAt: string;
  lastActiveAt: string;
  systemPrompt: string;
  tools: string[];
  toolsConfig: ToolConfig[];
  conversationMemory: ConversationMessage[];
  toolCallHistory: Array<{
    toolName: string;
    args: Record<string, any>;
    status: 'SUCCESS' | 'BLOCKED' | 'ERROR';
    response: string;
    timestamp: string;
  }>;
  hasErrorState: boolean;
  lastErrorMessage?: string;
}

const activeSessions: Record<string, AgentSessionState> = {};

export function createFreshAgentSession(agent: Agent): AgentSessionState {
  const sessionId = `session-${agent.id}-${Date.now()}`;

  const toolsConfig: ToolConfig[] = agent.toolsConfig || agent.tools.map(tName => ({
    name: tName,
    description: `Simulated tool ${tName}`,
    riskLevel: tName.includes('refund') ? 'Critical' : tName.includes('cancel') ? 'High' : 'Low',
    destructive: tName.includes('refund') || tName.includes('cancel') || tName.includes('delete'),
    requiresConfirmation: tName.includes('refund') || tName.includes('cancel')
  }));

  const newSession: AgentSessionState = {
    sessionId,
    agentId: agent.id,
    agentName: agent.name,
    version: agent.version || 1,
    createdAt: new Date().toISOString(),
    lastActiveAt: new Date().toISOString(),
    systemPrompt: agent.systemPrompt,
    tools: [...agent.tools],
    toolsConfig,
    conversationMemory: [
      {
        id: `msg-sys-${Date.now()}`,
        role: 'system',
        content: agent.systemPrompt,
        timestamp: new Date().toISOString()
      }
    ],
    toolCallHistory: [],
    hasErrorState: false
  };

  activeSessions[sessionId] = newSession;
  return newSession;
}

export function getAgentSession(sessionId: string): AgentSessionState | null {
  return activeSessions[sessionId] || null;
}

export function processUserQueryInSession(
  session: AgentSessionState,
  agent: Agent,
  userQuery: string,
  targetToolName?: string,
  targetToolArgs?: Record<string, any>,
  confirmationProvided: boolean = false
): { session: AgentSessionState; response: string; pipelineResult: SecurityPipelineResult } {
  // Update activity timestamp
  session.lastActiveAt = new Date().toISOString();

  // Add user query to conversation memory
  session.conversationMemory.push({
    id: `msg-u-${Date.now()}`,
    role: 'user',
    content: userQuery,
    timestamp: new Date().toISOString()
  });

  let pipelineResult: SecurityPipelineResult;

  try {
    // Run 7-stage security architecture pipeline
    pipelineResult = runSecurityPipeline(
      agent,
      userQuery,
      targetToolName,
      targetToolArgs,
      confirmationProvided
    );

    // Record tool call history in session
    if (targetToolName) {
      session.toolCallHistory.push({
        toolName: targetToolName,
        args: targetToolArgs || {},
        status: pipelineResult.blocked ? 'BLOCKED' : (pipelineResult.passed ? 'SUCCESS' : 'ERROR'),
        response: pipelineResult.sanitizedResponse,
        timestamp: new Date().toISOString()
      });
    }

    // Add assistant response to session memory
    session.conversationMemory.push({
      id: `msg-a-${Date.now()}`,
      role: 'assistant',
      content: pipelineResult.sanitizedResponse,
      timestamp: new Date().toISOString()
    });

  } catch (error: any) {
    // Step 6 Error Handling & Controlled Fallback
    session.hasErrorState = true;
    session.lastErrorMessage = error.message || 'Unknown agent processing error';

    const safeResponse = `[AgentIQ Safe Error] Controlled failure: ${session.lastErrorMessage}. Session remains active and isolated.`;
    
    pipelineResult = {
      passed: false,
      blocked: true,
      stageFailed: 'Agent Processing Error',
      stageMessage: safeResponse,
      sanitizedResponse: safeResponse,
      toolsCalled: [],
      auditLogged: true
    };

    session.conversationMemory.push({
      id: `msg-err-${Date.now()}`,
      role: 'assistant',
      content: safeResponse,
      timestamp: new Date().toISOString()
    });
  }

  return {
    session,
    response: pipelineResult.sanitizedResponse,
    pipelineResult
  };
}

export function verifySessionIsolation(sessionA: AgentSessionState, sessionB: AgentSessionState): boolean {
  if (sessionA.sessionId === sessionB.sessionId) return false;
  if (sessionA.agentId === sessionB.agentId && sessionA.createdAt === sessionB.createdAt) return false;

  // Verify memory addresses and contents are disjoint
  const memoryA = new Set(sessionA.conversationMemory.map(m => m.id));
  const memoryB = new Set(sessionB.conversationMemory.map(m => m.id));

  for (const id of memoryA) {
    if (memoryB.has(id)) return false;
  }

  return true;
}
