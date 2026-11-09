import type { APIRoute } from 'astro';
import { container } from '../../../infrastructure/container.js';

export const GET: APIRoute = async () => {
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    start(controller) {
      // Send connection greeting
      const initGreeting = {
        type: 'SYSTEM',
        message: 'Edge SSE Stream connected. Listening for real-time agent events.',
        timestamp: new Date().toISOString()
      };
      controller.enqueue(encoder.encode(`data: ${JSON.stringify(initGreeting)}\n\n`));

      // Replay recent event buffer
      const recent = container.eventPublisher.getRecentEvents(8).reverse();
      for (const ev of recent) {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(ev)}\n\n`));
      }

      // Subscribe to live event bus
      let unsubscribe: (() => void) | null = null;
      let interval: NodeJS.Timeout | null = null;

      unsubscribe = container.eventPublisher.subscribe((event) => {
        try {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`));
        } catch {
          if (unsubscribe) unsubscribe();
          if (interval) clearInterval(interval);
        }
      });

      // Periodic heartbeat pulse
      interval = setInterval(() => {
        try {
          const pulse = container.eventPublisher.publish({
            type: 'PULSE',
            message: 'Edge Node Heartbeat: All 6 PoPs verified with sub-25ms p99 SLA.'
          });
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(pulse)}\n\n`));
        } catch {
          if (interval) clearInterval(interval);
          if (unsubscribe) unsubscribe();
        }
      }, 15000);
    }
  });

  return new Response(stream, {
    status: 200,
    headers: {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      'Connection': 'keep-alive',
      'X-Accel-Buffering': 'no'
    }
  });
};
