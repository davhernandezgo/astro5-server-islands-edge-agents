import type { AgentRole, AgentStatus, EdgeRegionCode } from '../types.js';

export interface AgentProps {
  id: string;
  name: string;
  role: AgentRole;
  status: AgentStatus;
  region: EdgeRegionCode;
  healthScore: number;
  activeTasksCount: number;
  processedEventsTotal: number;
  p99LatencyMs: number;
  lastActiveTimestamp: string;
}

export class Agent {
  private props: AgentProps;

  constructor(props: AgentProps) {
    this.validate(props);
    this.props = { ...props };
  }

  private validate(props: AgentProps): void {
    if (!props.id || props.id.trim().length === 0) {
      throw new Error('Agent id cannot be empty.');
    }
    if (!props.name || props.name.trim().length === 0) {
      throw new Error('Agent name cannot be empty.');
    }
    if (props.healthScore < 0 || props.healthScore > 100) {
      throw new Error('Health score must be between 0 and 100.');
    }
    if (props.p99LatencyMs < 0) {
      throw new Error('Latency cannot be negative.');
    }
  }

  get id(): string {
    return this.props.id;
  }

  get name(): string {
    return this.props.name;
  }

  get role(): AgentRole {
    return this.props.role;
  }

  get status(): AgentStatus {
    return this.props.status;
  }

  get region(): EdgeRegionCode {
    return this.props.region;
  }

  get healthScore(): number {
    return this.props.healthScore;
  }

  get activeTasksCount(): number {
    return this.props.activeTasksCount;
  }

  get processedEventsTotal(): number {
    return this.props.processedEventsTotal;
  }

  get p99LatencyMs(): number {
    return this.props.p99LatencyMs;
  }

  get lastActiveTimestamp(): string {
    return this.props.lastActiveTimestamp;
  }

  public transitionTo(newStatus: AgentStatus): void {
    this.props.status = newStatus;
    this.props.lastActiveTimestamp = new Date().toISOString();
  }

  public recordExecution(latencyMs: number, success: boolean): void {
    this.props.processedEventsTotal += 1;
    // Exponential moving average for p99 latency estimation
    this.props.p99LatencyMs = Math.round(this.props.p99LatencyMs * 0.85 + latencyMs * 0.15);
    this.props.lastActiveTimestamp = new Date().toISOString();

    if (!success) {
      this.props.healthScore = Math.max(0, this.props.healthScore - 12);
      if (this.props.healthScore < 40) {
        this.props.status = 'DEGRADED';
      }
    } else {
      this.props.healthScore = Math.min(100, this.props.healthScore + 2);
      if (this.props.healthScore >= 70 && this.props.status === 'DEGRADED') {
        this.props.status = 'IDLE';
      }
    }
  }

  public assignTask(): void {
    this.props.activeTasksCount += 1;
    this.props.status = 'EXECUTING';
  }

  public completeTask(): void {
    this.props.activeTasksCount = Math.max(0, this.props.activeTasksCount - 1);
    if (this.props.activeTasksCount === 0) {
      this.props.status = 'IDLE';
    }
  }

  public toJSON(): AgentProps {
    return { ...this.props };
  }
}
