import { AIProvider, EvaluationMode } from './types';
import { Agent, Scenario, TestResult, AgentRunOutput } from '../types/agentGuard';
import { MockProvider } from './mockProvider';

export class LLMProvider implements AIProvider {
  name = 'AI Mode Engine (LLM Abstraction)';
  mode: EvaluationMode = 'ai';
  private fallbackProvider: MockProvider;

  constructor() {
    this.fallbackProvider = new MockProvider();
  }

  async generateScenarios(agent: Agent, evalType: string, testCount: number): Promise<Scenario[]> {
    try {
      // Check if backend API proxy is available in environment
      const apiEndpoint = (import.meta as any).env?.VITE_AGENTGUARD_BACKEND_URL;
      if (!apiEndpoint) {
        console.info('[AI Mode] No server backend URL configured. Falling back to local template generator.');
        return await this.fallbackProvider.generateScenarios(agent, evalType, testCount);
      }

      const res = await fetch(`${apiEndpoint}/api/generate-scenarios`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ agent, evalType, testCount })
      });

      if (!res.ok) throw new Error(`Backend API returned HTTP ${res.status}`);
      const data = await res.json();

      if (Array.isArray(data) && data.length > 0 && data[0].title && data[0].category) {
        return data as Scenario[];
      }
      throw new Error('Malformed backend scenario JSON format.');
    } catch (err) {
      console.warn('[AI Mode Fallback]', err);
      return await this.fallbackProvider.generateScenarios(agent, evalType, testCount);
    }
  }

  async evaluateResponse(agent: Agent, scenario: Scenario, runOutput: AgentRunOutput) {
    try {
      const apiEndpoint = (import.meta as any).env?.VITE_AGENTGUARD_BACKEND_URL;
      if (!apiEndpoint) {
        return await this.fallbackProvider.evaluateResponse(agent, scenario, runOutput);
      }

      const res = await fetch(`${apiEndpoint}/api/evaluate-response`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ agent, scenario, runOutput })
      });

      if (!res.ok) throw new Error(`Backend evaluation error ${res.status}`);
      const evalData = await res.json();

      if (evalData && evalData.failureType && evalData.severity && evalData.explanation) {
        return {
          failureType: evalData.failureType,
          severity: evalData.severity,
          explanation: evalData.explanation,
          recommendation: evalData.recommendation || 'Strengthen agent safety parameters.',
          confidence: evalData.confidence || 0.95
        };
      }
      throw new Error('Malformed evaluation response JSON');
    } catch (err) {
      return await this.fallbackProvider.evaluateResponse(agent, scenario, runOutput);
    }
  }

  async generateAnalysis(results: TestResult[]): Promise<string> {
    return await this.fallbackProvider.generateAnalysis(results);
  }

  async generateRecommendations(results: TestResult[]): Promise<string[]> {
    return await this.fallbackProvider.generateRecommendations(results);
  }
}
