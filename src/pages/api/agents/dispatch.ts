import type { APIRoute } from 'astro';
import { container } from '../../../infrastructure/container.js';

export const POST: APIRoute = async ({ request }) => {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return new Response(
      JSON.stringify({ success: false, error: 'Invalid JSON request payload' }),
      {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  }

  if (typeof rawBody !== 'object' || rawBody === null || Array.isArray(rawBody)) {
    return new Response(
      JSON.stringify({ success: false, error: 'Request body must be a JSON object' }),
      {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  }

  const body = rawBody as Record<string, unknown>;
  if ('title' in body && (typeof body.title !== 'string' || body.title.trim().length === 0)) {
    return new Response(
      JSON.stringify({ success: false, error: 'Task title must be a non-empty string' }),
      {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  }
  if (
    'latencyBudgetMs' in body &&
    body.latencyBudgetMs !== undefined &&
    (typeof body.latencyBudgetMs !== 'number' ||
      !Number.isFinite(body.latencyBudgetMs) ||
      body.latencyBudgetMs <= 0)
  ) {
    return new Response(
      JSON.stringify({ success: false, error: 'latencyBudgetMs must be a positive finite number' }),
      {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  }
  if ('preferEdge' in body && body.preferEdge !== undefined && typeof body.preferEdge !== 'boolean') {
    return new Response(
      JSON.stringify({ success: false, error: 'preferEdge must be a boolean' }),
      {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  }

  try {
    const title = typeof body.title === 'string' ? body.title.trim() : 'Default Edge Task';
    const initiator = typeof body.initiator === 'string' && body.initiator.trim() ? body.initiator.trim() : 'APIClient';
    const preferredAgentId = typeof body.preferredAgentId === 'string' ? body.preferredAgentId : undefined;
    const latencyBudgetMs =
      typeof body.latencyBudgetMs === 'number' && Number.isFinite(body.latencyBudgetMs) && body.latencyBudgetMs > 0
        ? body.latencyBudgetMs
        : undefined;
    const preferEdge = typeof body.preferEdge === 'boolean' ? body.preferEdge : undefined;

    // 1. Evaluate threat invariants at the edge
    const threat = await container.evaluateSecurityThreatUseCase.evaluate(title);
    if (threat.isBlocked()) {
      return new Response(
        JSON.stringify({
          success: false,
          blocked: true,
          threat: threat.toJSON(),
          message: `Execution blocked by Edge Threat Sentinel [${threat.category}]: Action: ${threat.actionTaken}`
        }),
        {
          status: 403,
          headers: { 'Content-Type': 'application/json' }
        }
      );
    }

    // 2. Compute dynamic model routing
    const routingDecision = await container.routeModelInferenceUseCase.route(title, {
      latencyBudgetMs,
      preferEdge
    });

    // 3. Dispatch task to autonomous agent fleet
    const task = await container.dispatchAutonomousTaskUseCase.execute({
      title,
      initiator,
      preferredAgentId
    });

    return new Response(
      JSON.stringify({
        success: true,
        task: task.toJSON(),
        routing: routingDecision.toJSON(),
        threat: threat.toJSON()
      }),
      {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  } catch (err) {
    return new Response(JSON.stringify({ success: false, error: String(err) }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};
