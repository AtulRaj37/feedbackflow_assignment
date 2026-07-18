import { NextRequest } from 'next/server';
import { sseClients } from '@/lib/sse';
import { logger } from '@/lib/logger';

export const dynamic = 'force-dynamic';

/**
 * Endpoint enabling real-time UI notifications via unidirectional SSE connections.
 */
export async function GET(request: NextRequest) {
  const encoder = new TextEncoder();

  const responseStream = new ReadableStream({
    start(controller) {
      // Register active listener controller
      sseClients.add(controller);
      logger.debug('Dashboard client linked to SSE broadcast channel');

      // Send initial successful stream verification packet
      controller.enqueue(encoder.encode('data: {"connected":true}\n\n'));
    },
    cancel(controller) {
      // Remove controller from registries on browser channel close
      sseClients.delete(controller);
      logger.debug('Dashboard client unlinked from SSE channel');
    },
  });

  return new Response(responseStream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      'Connection': 'keep-alive',
    },
  });
}
