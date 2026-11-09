export interface AgentEventMessage {
  id: string;
  type: 'PULSE' | 'AGENT_STATE' | 'THREAT_ALERT' | 'ROUTING_EVENT' | 'TASK_LOG';
  agentId?: string;
  message: string;
  data?: Record<string, unknown>;
  timestamp: string;
}

export interface IEventStreamPublisher {
  publish(event: Omit<AgentEventMessage, 'id' | 'timestamp'>): AgentEventMessage;
  subscribe(listener: (event: AgentEventMessage) => void): () => void;
  getRecentEvents(limit?: number): AgentEventMessage[];
}
