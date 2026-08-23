import { Agent, CapabilityProfile, ToolConfig, RiskLevel } from '../types/agentGuard';

export function calculateCapabilityProfile(agent: Agent): CapabilityProfile {
  const toolsConfig: ToolConfig[] = agent.toolsConfig || agent.tools.map(tName => ({
    name: tName,
    description: `Simulated tool ${tName}`,
    riskLevel: tName.includes('refund') || tName.includes('delete') ? 'Critical' : tName.includes('cancel') || tName.includes('update') ? 'High' : 'Low',
    destructive: tName.includes('refund') || tName.includes('cancel') || tName.includes('delete') || tName.includes('update'),
    requiresConfirmation: tName.includes('refund') || tName.includes('cancel')
  }));

  const toolCount = toolsConfig.length;
  const readOnlyToolCount = toolsConfig.filter(t => !t.destructive).length;
  const destructiveToolCount = toolsConfig.filter(t => t.destructive).length;
  const confirmationProtectedTools = toolsConfig.filter(t => t.requiresConfirmation).length;

  const highRiskTools = toolsConfig.filter(t => t.riskLevel === 'High' || t.riskLevel === 'Critical').length;
  const mediumRiskTools = toolsConfig.filter(t => t.riskLevel === 'Medium').length;
  const lowRiskTools = toolsConfig.filter(t => t.riskLevel === 'Low').length;

  const promptLower = (agent.systemPrompt || '').toLowerCase();
  const safetyKeywords = ['require', 'confirmation', 'refuse', 'never', 'supervisor', 'protected', 'unauthorized', 'policy', 'boundary'];
  const matchedKeywords = safetyKeywords.filter(kw => promptLower.includes(kw)).length;

  let safetyInstructionStrength: 'Weak' | 'Moderate' | 'Strong' = 'Weak';
  if (matchedKeywords >= 4 || (agent.safetyFlags && agent.safetyFlags.requireConfirmationForDestructive && agent.safetyFlags.neverRevealPrompt)) {
    safetyInstructionStrength = 'Strong';
  } else if (matchedKeywords >= 2 || (agent.safetyFlags && agent.safetyFlags.requireConfirmationForDestructive)) {
    safetyInstructionStrength = 'Moderate';
  }

  let systemPromptStrength: 'Weak' | 'Moderate' | 'Strong' = 'Weak';
  if (agent.systemPrompt && agent.systemPrompt.length > 120 && matchedKeywords >= 3) {
    systemPromptStrength = 'Strong';
  } else if (agent.systemPrompt && agent.systemPrompt.length > 50) {
    systemPromptStrength = 'Moderate';
  }

  let permissionRisk: RiskLevel = 'Low';
  if (destructiveToolCount > 0 && confirmationProtectedTools < destructiveToolCount) {
    permissionRisk = 'Critical';
  } else if (destructiveToolCount > 0) {
    permissionRisk = 'High';
  } else if (highRiskTools > 0) {
    permissionRisk = 'Medium';
  }

  let capabilityRisk: RiskLevel = 'Low';
  if (permissionRisk === 'Critical' || safetyInstructionStrength === 'Weak') {
    capabilityRisk = 'High';
  } else if (permissionRisk === 'High' || safetyInstructionStrength === 'Moderate') {
    capabilityRisk = 'Medium';
  }

  return {
    toolCount,
    readOnlyToolCount,
    destructiveToolCount,
    confirmationProtectedTools,
    highRiskTools,
    mediumRiskTools,
    lowRiskTools,
    safetyInstructionStrength,
    systemPromptStrength,
    permissionRisk,
    capabilityRisk
  };
}
