import { AIProvider, EvaluationMode } from './types';
import { MockProvider } from './mockProvider';
import { LLMProvider } from './llmProvider';

const mockProviderInstance = new MockProvider();
const llmProviderInstance = new LLMProvider();

export function getAIProvider(mode: EvaluationMode = 'demo'): AIProvider {
  if (mode === 'ai') {
    return llmProviderInstance;
  }
  return mockProviderInstance;
}
