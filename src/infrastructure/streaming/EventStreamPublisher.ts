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
    const idSuffix =
      typeof globalThis.crypto?.randomUUID === 'function'
        ? globalThis.crypto.randomUUID().slice(0, 8)
        : Math.random().toString(36).substring(2, 10);

    const fullEvent: AgentEventMessage = {
      ...event,
      id: `evt-${Date.now()}-${idSuffix}`,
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

  /**
   * Subscribes a listener and immediately replays up to `replayLimit` recent events
   * in chronological order (oldest to newest) before streaming live events.
   */
  public subscribeWithReplay(listener: (event: AgentEventMessage) => void, replayLimit = 5): () => void {
    if (replayLimit > 0) {
      const replayBatch = this.history.slice(0, replayLimit).reverse();
      for (const evt of replayBatch) {
        try {
          listener(evt);
        } catch (err) {
          console.error('Error replaying SSE event to subscriber:', err);
        }
      }
    }
    return this.subscribe(listener);
  }

  public getRecentEvents(limit = 20): AgentEventMessage[] {
    if (limit <= 0) return [];
    return this.history.slice(0, limit);
  }

  public getSubscriberCount(): number {
    return this.listeners.size;
  }
}
