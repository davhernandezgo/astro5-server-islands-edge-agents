import type { ModelTier } from '../types.js';

export interface ModelRoutingDecisionProps {
  decisionId: string;
  taskComplexity: number; // 0.0 to 1.0
  latencyBudgetMs: number;
  contextTokenCount: number;
  selectedTier: ModelTier;
  modelTarget: string;
  estimatedLatencyMs: number;
  estimatedCostUsd: number;
  reasoningSummary: string;
  timestamp: string;
}

export class ModelRoutingDecision {
  private props: ModelRoutingDecisionProps;

  constructor(props: ModelRoutingDecisionProps) {
    if (props.taskComplexity < 0 || props.taskComplexity > 1) {
      throw new Error('Task complexity must be between 0.0 and 1.0.');
    }
    this.props = { ...props };
  }

  get decisionId(): string {
    return this.props.decisionId;
  }

  get taskComplexity(): number {
    return this.props.taskComplexity;
  }

  get latencyBudgetMs(): number {
    return this.props.latencyBudgetMs;
  }

  get contextTokenCount(): number {
    return this.props.contextTokenCount;
  }

  get selectedTier(): ModelTier {
    return this.props.selectedTier;
  }

  get modelTarget(): string {
    return this.props.modelTarget;
  }

  get estimatedLatencyMs(): number {
    return this.props.estimatedLatencyMs;
  }

  get estimatedCostUsd(): number {
    return this.props.estimatedCostUsd;
  }

  get reasoningSummary(): string {
    return this.props.reasoningSummary;
  }

  get timestamp(): string {
    return this.props.timestamp;
  }

  public isEdgeExecution(): boolean {
    return this.props.selectedTier === 'EDGE_LOCAL_SLM';
  }

  public toJSON(): ModelRoutingDecisionProps {
    return { ...this.props };
  }
}
