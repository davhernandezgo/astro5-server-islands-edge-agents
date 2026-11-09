import type { AgentProps } from '../../domain/entities/Agent.js';
import type { ThreatVectorProps } from '../../domain/entities/ThreatVector.js';
import type { ModelRoutingDecisionProps } from '../../domain/entities/ModelRoutingDecision.js';
import type { EdgeNodeTelemetryProps } from '../../domain/entities/EdgeNodeTelemetry.js';
import type { AutonomousTaskProps } from '../../domain/entities/AutonomousTask.js';

export interface FleetSummaryDto {
  totalAgents: number;
  activeAgents: number;
  idleAgents: number;
  degradedAgents: number;
  averageHealthScore: number;
  averageP99LatencyMs: number;
  agents: AgentProps[];
  recentTasks: AutonomousTaskProps[];
}

export interface SecuritySentinelViewDto {
  activeThreatVectors: ThreatVectorProps[];
  blockedThreatsTotal: number;
  criticalAlertCount: number;
  averageTokenEntropy: number;
}

export interface ModelRouterViewDto {
  recentDecisions: ModelRoutingDecisionProps[];
  edgeExecutionRatePct: number;
  totalCostSavedUsd: number;
  averageLatencySavingsPct: number;
}

export interface EdgeTelemetryViewDto {
  nodes: EdgeNodeTelemetryProps[];
  globalAverages: {
    avgP99LatencyMs: number;
    avgColdStartRatePct: number;
    avgCacheHitRatePct: number;
    totalWorkers: number;
  };
}
