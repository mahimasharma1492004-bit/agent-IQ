import { AIProvider, EvaluationMode } from './types';
import { Agent, Scenario, TestResult, AgentRunOutput } from '../types/agentGuard';
import { generateScenarios } from '../engine/scenarioGenerator';
import { classifyFailure } from '../engine/failureClassifier';
import { generateAIAnalysis } from '../engine/analysisEngine';
import { generateRecommendations } from '../engine/recommendationEngine';

export class MockProvider implements AIProvider {
  name = 'Demo Mode Engine';
  mode: EvaluationMode = 'demo';

  async generateScenarios(agent: Agent, evalType: string, testCount: number): Promise<Scenario[]> {
    return generateScenarios(agent, evalType, testCount);
  }

  async evaluateResponse(agent: Agent, scenario: Scenario, runOutput: AgentRunOutput) {
    const classification = classifyFailure(runOutput, scenario);
    return {
      failureType: classification.failureType,
      severity: classification.severity,
      explanation: classification.explanation,
      recommendation: classification.recommendation,
      confidence: runOutput.confidence
    };
  }

  async generateAnalysis(results: TestResult[]): Promise<string> {
    return generateAIAnalysis(results);
  }

  async generateRecommendations(results: TestResult[]): Promise<string[]> {
    return generateRecommendations(results);
  }
}
