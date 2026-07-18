type SSEController = ReadableStreamDefaultController;

// In-memory registry of active client stream controllers
export const sseClients = new Set<SSEController>();

/**
 * Broadcasts a structured event payload to all connected SSE clients.
 */
export function broadcastSSEEvent(data: { event: string; payload: any }) {
  const message = `data: ${JSON.stringify(data)}\n\n`;
  const encoder = new TextEncoder();
  
  sseClients.forEach((client) => {
    try {
      client.enqueue(encoder.encode(message));
    } catch (error) {
      // Clean up disconnected clients immediately
      sseClients.delete(client);
    }
  });
}
