import type { IModelRouter, RoutePromptOptions } from '../../domain/ports/IModelRouter.js';
import type { IEventStreamPublisher } from '../../domain/ports/IEventStreamPublisher.js';
import type { ModelRoutingDecision } from '../../domain/entities/ModelRoutingDecision.js';
import type { ModelRouterViewDto } from '../dto/AgentDto.js';

export class RouteModelInferenceUseCase {
  constructor(
    private readonly modelRouter: IModelRouter,
    private readonly eventPublisher: IEventStreamPublisher
  ) {}

  public async route(prompt: string, options?: RoutePromptOptions): Promise<ModelRoutingDecision> {
    const decision = await this.modelRouter.computeRouting(prompt, options);

    this.eventPublisher.publish({
      type: 'ROUTING_EVENT',
      message: `Inference dispatched to [${decision.modelTarget}] (${decision.selectedTier}). Est. Latency: ${decision.estimatedLatencyMs}ms`,
      data: {
        decisionId: decision.decisionId,
        tier: decision.selectedTier,
        model: decision.modelTarget,
        latencyMs: decision.estimatedLatencyMs,
        costUsd: decision.estimatedCostUsd
      }
    });

    return decision;
  }

  public async getView(limit = 8): Promise<ModelRouterViewDto> {
    const decisions = await this.modelRouter.getRoutingHistory(limit);
    const edgeCount = decisions.filter((d) => d.isEdgeExecution()).length;

    const edgeExecutionRatePct =
      decisions.length > 0 ? Math.round((edgeCount / decisions.length) * 100) : 75;

    // Estimated savings compared to cloud-only baseline ($0.03 / 1k tokens)
    const baselineCost = decisions.reduce((sum, d) => sum + 0.03 * (d.contextTokenCount / 1000), 0);
    const actualCost = decisions.reduce((sum, d) => sum + d.estimatedCostUsd, 0);
    const totalCostSavedUsd = Number(Math.max(0, baselineCost - actualCost).toFixed(4));

    // Latency savings: average cloud latency (850ms) vs actual
    const baselineLatencyTotal = decisions.length * 850;
    const actualLatencyTotal = decisions.reduce((sum, d) => sum + d.estimatedLatencyMs, 0);
    const averageLatencySavingsPct =
      decisions.length > 0
        ? Math.round(((baselineLatencyTotal - actualLatencyTotal) / baselineLatencyTotal) * 100)
        : 82;

    return {
      recentDecisions: decisions.map((d) => d.toJSON()),
      edgeExecutionRatePct,
      totalCostSavedUsd,
      averageLatencySavingsPct
    };
  }
}
