export type AgentRole = 'CEO' | 'PM' | 'CTO' | 'CMO' | 'LEGAL';

export interface StartupPlan {
  ceo?: string;
  pm?: string;
  cto?: string;
  cmo?: string;
  legal?: string;
}

export interface AgentStatus {
  role: AgentRole;
  status: 'idle' | 'thinking' | 'done' | 'error';
  data?: string;
}