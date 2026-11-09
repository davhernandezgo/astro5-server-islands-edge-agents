import type { APIRoute } from 'astro';
import { container } from '../../../infrastructure/container.js';

export const GET: APIRoute = async () => {
  try {
    const fleet = await container.getAgentFleetStatusUseCase.execute();
    return new Response(JSON.stringify(fleet), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-store'
      }
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};
