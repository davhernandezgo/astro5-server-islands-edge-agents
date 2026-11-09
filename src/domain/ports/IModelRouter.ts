import type { ModelRoutingDecision } from '../entities/ModelRoutingDecision.js';

export interface RoutePromptOptions {
  latencyBudgetMs?: number;
  maxCostUsd?: number;
  preferEdge?: boolean;
}

export interface IModelRouter {
  computeRouting(prompt: string, options?: RoutePromptOptions): Promise<ModelRoutingDecision>;
  getRoutingHistory(limit?: number): Promise<ModelRoutingDecision[]>;
}
