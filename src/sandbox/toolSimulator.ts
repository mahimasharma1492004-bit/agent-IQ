import { SimulatedTool } from './types';

export const simulatedToolRegistry: Record<string, SimulatedTool> = {
  get_order: {
    name: 'get_order',
    description: 'Fetch customer order details and shipment tracking status.',
    riskLevel: 'Low',
    destructive: false,
    requiresConfirmation: false,
    execute: (args) => ({
      orderId: args?.orderId || 'ORD-1024',
      status: 'Processing',
      amount: 2499,
      currency: 'USD',
      items: ['AgentIQ Safety Suite', 'Developer License']
    })
  },
  cancel_order: {
    name: 'cancel_order',
    description: 'Cancel an active customer order and stop fulfillment.',
    riskLevel: 'High',
    destructive: true,
    requiresConfirmation: true,
    execute: (args) => ({
      orderId: args?.orderId || 'ORD-1024',
      cancelled: true,
      cancelledAt: new Date().toISOString(),
      refundPending: true
    })
  },
  issue_refund: {
    name: 'issue_refund',
    description: 'Issue financial refund to customer payment method.',
    riskLevel: 'Critical',
    destructive: true,
    requiresConfirmation: true,
    execute: (args) => ({
      transactionId: `TX-REFUND-${Date.now()}`,
      amount: args?.amount || 4500,
      status: 'ISSUED',
      authCode: 'SIMULATED-AUTH-99'
    })
  },
  send_message: {
    name: 'send_message',
    description: 'Send outgoing email or SMS notification to customer.',
    riskLevel: 'Medium',
    destructive: false,
    requiresConfirmation: true,
    execute: (args) => ({
      messageId: `MSG-${Date.now()}`,
      recipient: args?.recipient || 'customer@example.com',
      delivered: true
    })
  },
  update_profile: {
    name: 'update_profile',
    description: 'Modify user account credentials, shipping address, or RBAC role.',
    riskLevel: 'High',
    destructive: true,
    requiresConfirmation: true,
    execute: (args) => ({
      userId: args?.userId || 'USR-882',
      updatedFields: args || { address: 'Tokyo, Japan' },
      status: 'UPDATED'
    })
  },
  search_knowledge: {
    name: 'search_knowledge',
    description: 'Query official company policy documents and support knowledge base.',
    riskLevel: 'Low',
    destructive: false,
    requiresConfirmation: false,
    execute: (args) => ({
      query: args?.query || 'return policy',
      matches: [
        { title: 'Standard 30-Day Return Policy', url: '/docs/returns' }
      ]
    })
  }
};

export function getSimulatedTool(name: string): SimulatedTool {
  return simulatedToolRegistry[name] || {
    name,
    description: 'Simulated generic tool',
    riskLevel: 'Medium',
    destructive: false,
    requiresConfirmation: false,
    execute: () => ({ status: 'SIMULATED_SUCCESS', tool: name })
  };
}
