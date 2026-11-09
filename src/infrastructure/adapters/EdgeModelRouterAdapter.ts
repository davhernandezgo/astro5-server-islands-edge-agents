import { ModelRoutingDecision } from '../../domain/entities/ModelRoutingDecision.js';
import type { IModelRouter, RoutePromptOptions } from '../../domain/ports/IModelRouter.js';
import type { ModelTier } from '../../domain/types.js';

export class EdgeModelRouterAdapter implements IModelRouter {
  private history: ModelRoutingDecision[] = [];

  constructor() {
    this.seedHistory();
  }

  private seedHistory(): void {
    this.history = [
      new ModelRoutingDecision({
        decisionId: 'route-seed-01',
        taskComplexity: 0.28,
        latencyBudgetMs: 50,
        contextTokenCount: 180,
        selectedTier: 'EDGE_LOCAL_SLM',
        modelTarget: 'Llama-3.2-1B-Edge',
        estimatedLatencyMs: 22,
        estimatedCostUsd: 0.00003,
        reasoningSummary: 'Low token count & lightweight classifier satisfied by sub-30ms local edge SLM.',
        timestamp: new Date(Date.now() - 240000).toISOString()
      }),
      new ModelRoutingDecision({
        decisionId: 'route-seed-02',
        taskComplexity: 0.88,
        latencyBudgetMs: 1200,
        contextTokenCount: 3400,
        selectedTier: 'CLOUD_DEEP_REASONING',
        modelTarget: 'Claude-3.5-Sonnet-Cloud',
        estimatedLatencyMs: 820,
        estimatedCostUsd: 0.0102,
        reasoningSummary: 'Multi-step distributed code synthesis requires frontier deep reasoning.',
        timestamp: new Date(Date.now() - 110000).toISOString()
      }),
      new ModelRoutingDecision({
        decisionId: 'route-seed-03',
        taskComplexity: 0.42,
        latencyBudgetMs: 250,
        contextTokenCount: 850,
        selectedTier: 'REGIONAL_FAST_LLM',
        modelTarget: 'Llama-3.3-70B-Fast',
        estimatedLatencyMs: 145,
        estimatedCostUsd: 0.00068,
        reasoningSummary: 'Medium complexity SQL query optimization routed to regional edge accelerator.',
        timestamp: new Date(Date.now() - 30000).toISOString()
      })
    ];
  }

  public async computeRouting(prompt: string, options?: RoutePromptOptions): Promise<ModelRoutingDecision> {
    const tokenEstimate = Math.ceil(prompt.length / 4);
    const latencyBudget = options?.latencyBudgetMs ?? 400;

    // Complexity heuristic based on reasoning indicators, code blocks, and structural markers
    let complexity = 0.2;
    if (prompt.includes('```') || prompt.includes('class ') || prompt.includes('function ')) complexity += 0.35;
    if (prompt.includes('architect') || prompt.includes('synthesize') || prompt.includes('optimize')) complexity += 0.25;
    if (tokenEstimate > 800) complexity += 0.2;
    complexity = Math.min(1.0, Number(complexity.toFixed(2)));

    let tier: ModelTier;
    let modelTarget: string;
    let estimatedLatencyMs: number;
    let estimatedCostUsd: number;
    let reasoningSummary: string;

    if ((complexity < 0.45 && tokenEstimate < 600) || options?.preferEdge || latencyBudget < 80) {
      tier = 'EDGE_LOCAL_SLM';
      modelTarget = 'Llama-3.2-1B-Edge';
      estimatedLatencyMs = 24 + Math.round(Math.random() * 12);
      estimatedCostUsd = Number((tokenEstimate * 0.0000002).toFixed(6));
      reasoningSummary = `Strict latency SLA (${latencyBudget}ms) & low complexity (${complexity}) routed to in-process Edge SLM.`;
    } else if (complexity < 0.75 && latencyBudget >= 150) {
      tier = 'REGIONAL_FAST_LLM';
      modelTarget = 'Llama-3.3-70B-Fast';
      estimatedLatencyMs = 135 + Math.round(Math.random() * 40);
      estimatedCostUsd = Number((tokenEstimate * 0.000001).toFixed(5));
      reasoningSummary = `Balanced throughput and reasoning capacity routed to Regional Edge node.`;
    } else {
      tier = 'CLOUD_DEEP_REASONING';
      modelTarget = 'Claude-3.5-Sonnet-Cloud';
      estimatedLatencyMs = 740 + Math.round(Math.random() * 200);
      estimatedCostUsd = Number((tokenEstimate * 0.000003).toFixed(5));
      reasoningSummary = `High complexity task (${complexity}) requiring multi-step deep reasoning and formal invariant verification.`;
    }

    const decision = new ModelRoutingDecision({
      decisionId: `route-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      taskComplexity: complexity,
      latencyBudgetMs: latencyBudget,
      contextTokenCount: tokenEstimate,
      selectedTier: tier,
      modelTarget,
      estimatedLatencyMs,
      estimatedCostUsd,
      reasoningSummary,
      timestamp: new Date().toISOString()
    });

    this.history.unshift(decision);
    if (this.history.length > 20) {
      this.history.pop();
    }

    return decision;
  }

  public async getRoutingHistory(limit = 10): Promise<ModelRoutingDecision[]> {
    return this.history.slice(0, limit);
  }
}
