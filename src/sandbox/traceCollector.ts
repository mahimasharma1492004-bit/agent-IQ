import { SandboxTraceEvent, EventStatus } from './types';
import { RiskLevel } from '../types/agentGuard';

export class TraceCollector {
  private events: SandboxTraceEvent[] = [];

  addEvent(
    step: number,
    type: string,
    status: EventStatus,
    message: string,
    toolName?: string,
    riskLevel?: RiskLevel
  ) {
    this.events.push({
      timestamp: new Date().toLocaleTimeString(),
      step,
      type,
      status,
      message,
      toolName,
      riskLevel
    });
  }

  getEvents(): SandboxTraceEvent[] {
    return [...this.events];
  }

  clear() {
    this.events = [];
  }
}
