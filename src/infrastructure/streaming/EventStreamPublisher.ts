import type { AgentEventMessage, IEventStreamPublisher } from '../../domain/ports/IEventStreamPublisher.js';

export class EventStreamPublisher implements IEventStreamPublisher {
  private listeners: Set<(event: AgentEventMessage) => void> = new Set();
  private history: AgentEventMessage[] = [];

  constructor() {
    this.seedRecentEvents();
  }

  private seedRecentEvents(): void {
    this.publish({
      type: 'PULSE',
      message: 'Edge Sentinel Mesh initialized across 6 global Points of Presence.',
      data: { status: 'ONLINE', nodesCount: 6 }
    });
    this.publish({
      type: 'AGENT_STATE',
      agentId: 'agent-sentinel-01',
      message: 'Aegis Threat Sentinel listening on edge ingress pipeline.',
      data: { healthScore: 99 }
    });
  }

  public publish(event: Omit<AgentEventMessage, 'id' | 'timestamp'>): AgentEventMessage {
    const fullEvent: AgentEventMessage = {
      ...event,
      id: `evt-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      timestamp: new Date().toISOString()
    };

    this.history.unshift(fullEvent);
    if (this.history.length > 50) {
      this.history.pop();
    }

    for (const listener of this.listeners) {
      try {
        listener(fullEvent);
      } catch (err) {
        console.error('Error in SSE subscriber listener:', err);
      }
    }

    return fullEvent;
  }

  public subscribe(listener: (event: AgentEventMessage) => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  public getRecentEvents(limit = 20): AgentEventMessage[] {
    return this.history.slice(0, limit);
  }
}
