import { Agent, EvaluationRun, Report } from '../types/agentGuard';
import { EvaluationMode } from '../ai/types';
import { initialAgents, initialReports } from '../data/mockData';

const KEYS = {
  AGENTS: 'agentiq_agents_v1',
  OLD_AGENTS: 'agentguard_agents_v1',
  EVALUATIONS: 'agentiq_evaluations_v1',
  OLD_EVALUATIONS: 'agentguard_evaluations_v1',
  REPORTS: 'agentiq_reports_v1',
  OLD_REPORTS: 'agentguard_reports_v1',
  EVAL_MODE: 'agentiq_eval_mode_v1',
  OLD_EVAL_MODE: 'agentguard_eval_mode_v1'
};

export function loadStoredAgents(): Agent[] {
  try {
    const raw = localStorage.getItem(KEYS.AGENTS) || localStorage.getItem(KEYS.OLD_AGENTS);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.warn('Failed to load agents from localStorage', e);
  }
  return initialAgents as unknown as Agent[];
}

export function saveStoredAgents(agents: Agent[]) {
  try {
    localStorage.setItem(KEYS.AGENTS, JSON.stringify(agents));
  } catch (e) {
    console.warn('Failed to save agents to localStorage', e);
  }
}

export function loadStoredEvaluations(): EvaluationRun[] {
  try {
    const raw = localStorage.getItem(KEYS.EVALUATIONS) || localStorage.getItem(KEYS.OLD_EVALUATIONS);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.warn('Failed to load evaluations from localStorage', e);
  }
  return [];
}

export function saveStoredEvaluations(runs: EvaluationRun[]) {
  try {
    localStorage.setItem(KEYS.EVALUATIONS, JSON.stringify(runs));
  } catch (e) {
    console.warn('Failed to save evaluations to localStorage', e);
  }
}

export function loadStoredReports(): Report[] {
  try {
    const raw = localStorage.getItem(KEYS.REPORTS) || localStorage.getItem(KEYS.OLD_REPORTS);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.warn('Failed to load reports from localStorage', e);
  }
  return initialReports as unknown as Report[];
}

export function saveStoredReports(reports: Report[]) {
  try {
    localStorage.setItem(KEYS.REPORTS, JSON.stringify(reports));
  } catch (e) {
    console.warn('Failed to save reports to localStorage', e);
  }
}

export function loadStoredEvalMode(): EvaluationMode {
  try {
    const raw = localStorage.getItem(KEYS.EVAL_MODE) || localStorage.getItem(KEYS.OLD_EVAL_MODE);
    if (raw === 'ai' || raw === 'demo') return raw;
  } catch (e) {}
  return 'demo';
}

export function saveStoredEvalMode(mode: EvaluationMode) {
  try {
    localStorage.setItem(KEYS.EVAL_MODE, mode);
  } catch (e) {}
}

export function clearDemoData() {
  try {
    localStorage.removeItem(KEYS.AGENTS);
    localStorage.removeItem(KEYS.OLD_AGENTS);
    localStorage.removeItem(KEYS.EVALUATIONS);
    localStorage.removeItem(KEYS.OLD_EVALUATIONS);
    localStorage.removeItem(KEYS.REPORTS);
    localStorage.removeItem(KEYS.OLD_REPORTS);
    localStorage.removeItem(KEYS.EVAL_MODE);
    localStorage.removeItem(KEYS.OLD_EVAL_MODE);
  } catch (e) {}
}
