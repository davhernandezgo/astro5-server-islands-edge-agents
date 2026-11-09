import type { APIRoute } from 'astro';

export const GET: APIRoute = async () => {
  return new Response(
    JSON.stringify({
      status: 'HEALTHY',
      service: 'Astro 5 Server Islands - Real-time Edge Agent Hub',
      version: '1.0.0',
      timestamp: new Date().toISOString(),
      engine: 'Astro 5 Server Islands & Edge Worker Adapters',
      author: 'David E. Hernandez G (@davhernandezgo)'
    }),
    {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-store'
      }
    }
  );
};
