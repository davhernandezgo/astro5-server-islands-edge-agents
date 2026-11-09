import { Agent } from '../../domain/entities/Agent.js';
import { AutonomousTask } from '../../domain/entities/AutonomousTask.js';
import type { IAgentRepository } from '../../domain/ports/IAgentRepository.js';

export class InMemoryAgentRepository implements IAgentRepository {
  private agents: Map<string, Agent> = new Map();
  private tasks: AutonomousTask[] = [];

  constructor() {
    this.seedDefaults();
  }

  private seedDefaults(): void {
    const seedAgents: Agent[] = [
      new Agent({
        id: 'agent-sentinel-01',
        name: 'Aegis Threat Sentinel',
        role: 'SENTINEL_SECURITY',
        status: 'IDLE',
        region: 'iad',
        healthScore: 99,
        activeTasksCount: 0,
        processedEventsTotal: 18450,
        p99LatencyMs: 6,
        lastActiveTimestamp: new Date().toISOString()
      }),
      new Agent({
        id: 'agent-router-01',
        name: 'Hyperion Edge Router',
        role: 'MODEL_ROUTER',
        status: 'IDLE',
        region: 'fra',
        healthScore: 98,
        activeTasksCount: 0,
        processedEventsTotal: 34120,
        p99LatencyMs: 11,
        lastActiveTimestamp: new Date().toISOString()
      }),
      new Agent({
        id: 'agent-orchestrator-01',
        name: 'Atlas Task Orchestrator',
        role: 'TASK_ORCHESTRATOR',
        status: 'IDLE',
        region: 'sfo',
        healthScore: 97,
        activeTasksCount: 0,
        processedEventsTotal: 9480,
        p99LatencyMs: 24,
        lastActiveTimestamp: new Date().toISOString()
      }),
      new Agent({
        id: 'agent-cache-01',
        name: 'Chronos KV Sentinel',
        role: 'CACHE_TELEMETRY',
        status: 'IDLE',
        region: 'sin',
        healthScore: 100,
        activeTasksCount: 0,
        processedEventsTotal: 52900,
        p99LatencyMs: 3,
        lastActiveTimestamp: new Date().toISOString()
      })
    ];

    for (const a of seedAgents) {
      this.agents.set(a.id, a);
    }

    this.tasks = [
      new AutonomousTask({
        taskId: 'task-seed-01',
        title: 'Edge Ingress Invariant Validation & Entropy Audit',
        initiator: 'Aegis Threat Sentinel',
        assignedAgentId: 'agent-sentinel-01',
        status: 'COMPLETED',
        startedAt: new Date(Date.now() - 360000).toISOString(),
        completedAt: new Date(Date.now() - 359850).toISOString(),
        steps: [
          { stepNumber: 1, description: 'Token entropy scan', status: 'DONE', executionTimeMs: 12 },
          { stepNumber: 2, description: 'Jailbreak heuristics match', status: 'DONE', executionTimeMs: 18 },
          { stepNumber: 3, description: 'Edge sandbox isolation', status: 'DONE', executionTimeMs: 45 }
        ],
        finalOutput: 'All ingress buffers compliant. 0 anomalies detected across 1,200 sampled frames.'
      }),
      new AutonomousTask({
        taskId: 'task-seed-02',
        title: 'Pareto Optimal Model Routing for Context Expansion',
        initiator: 'Hyperion Edge Router',
        assignedAgentId: 'agent-router-01',
        status: 'COMPLETED',
        startedAt: new Date(Date.now() - 180000).toISOString(),
        completedAt: new Date(Date.now() - 179720).toISOString(),
        steps: [
          { stepNumber: 1, description: 'Context window sizing', status: 'DONE', executionTimeMs: 8 },
          { stepNumber: 2, description: 'Edge SLM vs Central LLM trade-off', status: 'DONE', executionTimeMs: 14 }
        ],
        finalOutput: 'Assigned to Llama-3.2-1B-Edge at FRA PoP (16ms latency, 99.4% budget savings).'
      })
    ];
  }

  public async getAgents(): Promise<Agent[]> {
    return Array.from(this.agents.values());
  }

  public async getAgentById(id: string): Promise<Agent | null> {
    return this.agents.get(id) ?? null;
  }

  public async saveAgent(agent: Agent): Promise<void> {
    this.agents.set(agent.id, agent);
  }

  public async getRecentTasks(): Promise<AutonomousTask[]> {
    return [...this.tasks].slice(-10).reverse();
  }

  public async createTask(task: AutonomousTask): Promise<void> {
    this.tasks.push(task);
  }

  public async updateTask(task: AutonomousTask): Promise<void> {
    const idx = this.tasks.findIndex((t) => t.taskId === task.taskId);
    if (idx !== -1) {
      this.tasks[idx] = task;
    } else {
      this.tasks.push(task);
    }
  }
}
