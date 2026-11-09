import type { APIRoute } from 'astro';
import { container } from '../../../infrastructure/container.js';

export const POST: APIRoute = async ({ request }) => {
  try {
    const body = await request.json();
    const title = typeof body.title === 'string' ? body.title : 'Default Edge Task';
    const initiator = typeof body.initiator === 'string' ? body.initiator : 'APIClient';
    const preferredAgentId = typeof body.preferredAgentId === 'string' ? body.preferredAgentId : undefined;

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
    const routingDecision = await container.routeModelInferenceUseCase.route(title);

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
