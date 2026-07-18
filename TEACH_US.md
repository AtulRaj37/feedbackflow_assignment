# Teach Us: Stop Defaulting to WebSockets (Use SSE Instead)

If there’s one thing I’ve noticed working on modern dashboards (like a customer feedback triage queue), it’s that the second a product manager asks for "real-time updates," engineers immediately reach for WebSockets (Socket.io, etc.). 

But honestly? WebSockets are often massive overkill and introduce a ton of unnecessary DevOps headaches.

For applications where data strictly flows in one direction—from the server to the client—I want to pitch **Server-Sent Events (SSE)** as a much better architectural pattern. I actually used it in this very machine test.

### The Problem with WebSockets
WebSockets are bi-directional and require protocol upgrades. That means they don't play nicely out-of-the-box with standard HTTP load balancers or Edge networks. You end up having to configure sticky sessions on your load balancer, set up a separate WebSocket server, and write a bunch of custom logic to handle connection drops and retries. It’s a lot of boilerplate for a simple "refresh the list" feature.

### Why SSE is Better (For Most Dashboards)
SSE is a standard HTTP protocol that just keeps a connection open and streams text events from the server. 

1. **It’s Just HTTP:** Because it operates over standard HTTP/1.1 or HTTP/2, it passes seamlessly through AWS ALBs, Nginx, and standard firewalls without any special configuration.
2. **Native Auto-Reconnection:** The browser’s native `EventSource` API is incredibly smart. If a user’s internet drops while they are looking at the admin dashboard, the browser silently attempts to reconnect on its own. It even sends a `Last-Event-ID` header automatically so the server can replay missed events. You don't have to write any custom retry logic.
3. **Serverless Friendly:** If you're using Next.js API Routes (like I did here), an SSE pipe is literally just returning a `ReadableStream`. You can push JSON chunks to connected clients effortlessly without maintaining a stateful server.

### How I Used It Here (Optimistic Data Sync)
I paired SSE with TanStack Query. Instead of the client aggressively polling the database every 5 seconds to check for new tickets, the browser just listens to the `/events` endpoint. 

When a user submits a ticket, the backend commits to Postgres and immediately broadcasts a tiny event: `{ type: 'NEW_TICKET' }`. The client catches this in milliseconds, softly invalidates its background cache, and triggers a silent refetch.

### The Takeaway
The result is a product that feels instantly responsive (like Notion or Linear) while using a fraction of the database querying overhead of traditional polling. Next time you need to build a real-time feed where the server just needs to push updates to the client, skip the WebSocket infrastructure and just use SSE. It saves a massive amount of engineering time.
