import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>FeedbackFlow API Reference</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Space+Grotesk:wght@600&family=Geist+Mono&display=swap" rel="stylesheet">
  <style>
    body {
      font-family: 'Inter', sans-serif;
      background-color: #0B0C0E;
      color: #F3F4F6;
    }
    h1, h2 {
      font-family: 'Space Grotesk', sans-serif;
    }
    code, pre {
      font-family: 'Geist Mono', monospace;
    }
  </style>
</head>
<body class="min-h-screen py-16 px-6 md:px-12 max-w-4xl mx-auto">
  <header class="border-b border-zinc-800 pb-8 mb-12">
    <div class="text-xs text-zinc-500 font-mono tracking-wider mb-2">FEEDBACKFLOW</div>
    <h1 class="text-4xl font-bold tracking-tight text-white mb-2">API Reference Spec</h1>
    <p class="text-zinc-400">Production-ready feedback intelligence platform endpoints for customer voice triaging and analytics.</p>
  </header>

  <main class="space-y-12">
    <!-- Sec: Overview -->
    <section class="space-y-4">
      <h2 class="text-2xl font-semibold text-white">Security & Headers</h2>
      <p class="text-sm text-zinc-400">Admin routes are guarded. Authenticate using the login route to receive a secure, HTTPOnly cookie named <code class="bg-zinc-900 text-zinc-300 px-1 py-0.5 rounded text-xs">feedbackflow_session</code>. All APIs return standard JSON envelopes.</p>
    </section>

    <!-- Envelopes -->
    <section class="bg-zinc-900/50 border border-zinc-800 rounded-lg p-6 space-y-4">
      <h3 class="text-sm font-semibold text-zinc-300 tracking-wider font-mono">STANDARD ENVELOPE SHAPE</h3>
      <div class="grid md:grid-cols-2 gap-6">
        <div>
          <div class="text-xs text-green-400 font-mono mb-2">Success Response</div>
          <pre class="bg-black/60 p-4 rounded text-xs text-zinc-300 overflow-x-auto">{\n  "success": true,\n  "data": { ... },\n  "error": null\n}</pre>
        </div>
        <div>
          <div class="text-xs text-red-400 font-mono mb-2">Error Response</div>
          <pre class="bg-black/60 p-4 rounded text-xs text-zinc-300 overflow-x-auto">{\n  "success": false,\n  "data": null,\n  "error": {\n    "code": "VALIDATION_ERROR",\n    "message": "Field errors present.",\n    "details": [ ... ]\n  }\n}</pre>
        </div>
      </div>
    </section>

    <!-- Sec: Endpoints -->
    <section class="space-y-8">
      <h2 class="text-2xl font-semibold text-white">Endpoints Directory</h2>

      <!-- Auth APIs -->
      <div class="space-y-4">
        <h3 class="text-lg font-medium text-zinc-300 border-b border-zinc-800 pb-2">Authentication</h3>

        <!-- Login -->
        <div class="border border-zinc-800 rounded-lg overflow-hidden bg-zinc-950">
          <div class="flex items-center justify-between bg-zinc-900 px-4 py-3">
            <div class="flex items-center space-x-2">
              <span class="bg-blue-600 text-white text-xs font-mono px-2 py-0.5 rounded">POST</span>
              <code class="text-sm font-mono text-zinc-300">/api/v1/auth/login</code>
            </div>
            <span class="text-xs text-zinc-500 font-mono">Public | Rate-Limited</span>
          </div>
          <div class="p-4 space-y-3">
            <p class="text-sm text-zinc-400">Verifies credentials and drops a secure, HTTPOnly cookie.</p>
            <div class="text-xs text-zinc-500 font-mono font-semibold">REQUEST BODY:</div>
            <pre class="bg-black p-3 rounded text-xs text-zinc-400">{\n  "username": "admin@feedbackflow.dev",\n  "password": "admin123"\n}</pre>
          </div>
        </div>

        <!-- Logout -->
        <div class="border border-zinc-800 rounded-lg overflow-hidden bg-zinc-950">
          <div class="flex items-center justify-between bg-zinc-900 px-4 py-3">
            <div class="flex items-center space-x-2">
              <span class="bg-blue-600 text-white text-xs font-mono px-2 py-0.5 rounded">POST</span>
              <code class="text-sm font-mono text-zinc-300">/api/v1/auth/logout</code>
            </div>
            <span class="text-xs text-zinc-500 font-mono">Public</span>
          </div>
          <div class="p-4 space-y-2">
            <p class="text-sm text-zinc-400">Clears the active administrative session token cookie immediately.</p>
          </div>
        </div>
      </div>

      <!-- Feedback APIs -->
      <div class="space-y-4">
        <h3 class="text-lg font-medium text-zinc-300 border-b border-zinc-800 pb-2">Feedback Management</h3>

        <!-- Submit Feedback -->
        <div class="border border-zinc-800 rounded-lg overflow-hidden bg-zinc-950">
          <div class="flex items-center justify-between bg-zinc-900 px-4 py-3">
            <div class="flex items-center space-x-2">
              <span class="bg-blue-600 text-white text-xs font-mono px-2 py-0.5 rounded">POST</span>
              <code class="text-sm font-mono text-zinc-300">/api/v1/feedback</code>
            </div>
            <span class="text-xs text-zinc-500 font-mono">Public | Rate-Limited</span>
          </div>
          <div class="p-4 space-y-3">
            <p class="text-sm text-zinc-400">Submits feedback, triggers sentiment analyzer, calculates urgency scoring, and fires SSE alerts.</p>
            <div class="text-xs text-zinc-500 font-mono font-semibold">REQUEST BODY:</div>
            <pre class="bg-black p-3 rounded text-xs text-zinc-400">{\n  "category": "bug" | "feature" | "inquiry" | "other",\n  "comment": "Comment string at least 10 chars...",\n  "rating": 1-5,\n  "reporterEmail": "user@example.com" (optional)\n}</pre>
          </div>
        </div>

        <!-- Query Feed -->
        <div class="border border-zinc-800 rounded-lg overflow-hidden bg-zinc-950">
          <div class="flex items-center justify-between bg-zinc-900 px-4 py-3">
            <div class="flex items-center space-x-2">
              <span class="bg-green-600 text-white text-xs font-mono px-2 py-0.5 rounded">GET</span>
              <code class="text-sm font-mono text-zinc-300">/api/v1/feedback</code>
            </div>
            <span class="text-xs text-zinc-500 font-mono">Admin Only</span>
          </div>
          <div class="p-4 space-y-3">
            <p class="text-sm text-zinc-400">Queries the paginated triage feedback queue, ordered by inbox priority and urgency score descending.</p>
            <div class="text-xs text-zinc-500 font-mono font-semibold">QUERY PARAMETERS:</div>
            <ul class="text-xs text-zinc-400 list-disc list-inside space-y-1">
              <li><code class="text-zinc-200 font-mono">page</code>: Page index (default: 1)</li>
              <li><code class="text-zinc-200 font-mono">limit</code>: Max items per page (default: 20, max: 100)</li>
              <li><code class="text-zinc-200 font-mono">category</code>: Filter by feedback category</li>
              <li><code class="text-zinc-200 font-mono">status</code>: Filter by triage resolution status</li>
              <li><code class="text-zinc-200 font-mono">sentiment</code>: Filter by sentiment tag (<code class="font-mono">positive</code>, <code class="font-mono">neutral</code>, <code class="font-mono">negative</code>)</li>
              <li><code class="text-zinc-200 font-mono">search</code>: Full-text search over comment strings</li>
            </ul>
          </div>
        </div>

        <!-- Single Detail -->
        <div class="border border-zinc-800 rounded-lg overflow-hidden bg-zinc-950">
          <div class="flex items-center justify-between bg-zinc-900 px-4 py-3">
            <div class="flex items-center space-x-2">
              <span class="bg-green-600 text-white text-xs font-mono px-2 py-0.5 rounded">GET</span>
              <code class="text-sm font-mono text-zinc-300">/api/v1/feedback/[id]</code>
            </div>
            <span class="text-xs text-zinc-500 font-mono">Admin Only</span>
          </div>
          <div class="p-4 space-y-2">
            <p class="text-sm text-zinc-400">Fetches details of a specific feedback ticket, including its full audit notes timeline.</p>
          </div>
        </div>

        <!-- Triage Status Update -->
        <div class="border border-zinc-800 rounded-lg overflow-hidden bg-zinc-950">
          <div class="flex items-center justify-between bg-zinc-900 px-4 py-3">
            <div class="flex items-center space-x-2">
              <span class="bg-yellow-600 text-white text-xs font-mono px-2 py-0.5 rounded">PATCH</span>
              <code class="text-sm font-mono text-zinc-300">/api/v1/feedback/[id]</code>
            </div>
            <span class="text-xs text-zinc-500 font-mono">Admin Only</span>
          </div>
          <div class="p-4 space-y-3">
            <p class="text-sm text-zinc-400">Updates the status flag of a ticket inside the triage workflow.</p>
            <div class="text-xs text-zinc-500 font-mono font-semibold">REQUEST BODY:</div>
            <pre class="bg-black p-3 rounded text-xs text-zinc-400">{\n  "status": "INBOX" | "TRIAGED" | "IN_PROGRESS" | "RESOLVED" | "ARCHIVED"\n}</pre>
          </div>
        </div>

        <!-- Add Notes -->
        <div class="border border-zinc-800 rounded-lg overflow-hidden bg-zinc-950">
          <div class="flex items-center justify-between bg-zinc-900 px-4 py-3">
            <div class="flex items-center space-x-2">
              <span class="bg-blue-600 text-white text-xs font-mono px-2 py-0.5 rounded">POST</span>
              <code class="text-sm font-mono text-zinc-300">/api/v1/feedback/[id]/notes</code>
            </div>
            <span class="text-xs text-zinc-500 font-mono">Admin Only</span>
          </div>
          <div class="p-4 space-y-3">
            <p class="text-sm text-zinc-400">Logs an internal note connected to the feedback, automatically binding the writing admin ID.</p>
            <div class="text-xs text-zinc-500 font-mono font-semibold">REQUEST BODY:</div>
            <pre class="bg-black p-3 rounded text-xs text-zinc-400">{\n  "content": "Note string content up to 1000 characters..."\n}</pre>
          </div>
        </div>
      </div>

      <!-- Real-Time & System APIs -->
      <div class="space-y-4">
        <h3 class="text-lg font-medium text-zinc-300 border-b border-zinc-800 pb-2">Real-Time & Health Services</h3>

        <!-- Health Check -->
        <div class="border border-zinc-800 rounded-lg overflow-hidden bg-zinc-950">
          <div class="flex items-center justify-between bg-zinc-900 px-4 py-3">
            <div class="flex items-center space-x-2">
              <span class="bg-green-600 text-white text-xs font-mono px-2 py-0.5 rounded">GET</span>
              <code class="text-sm font-mono text-zinc-300">/api/v1/health</code>
            </div>
            <span class="text-xs text-zinc-500 font-mono">Public</span>
          </div>
          <div class="p-4 space-y-2">
            <p class="text-sm text-zinc-400">Checks system vitals including PostgreSQL database ping, memory usage, and node runtime uptime.</p>
          </div>
        </div>

        <!-- SSE Stream -->
        <div class="border border-zinc-800 rounded-lg overflow-hidden bg-zinc-950">
          <div class="flex items-center justify-between bg-zinc-900 px-4 py-3">
            <div class="flex items-center space-x-2">
              <span class="bg-green-600 text-white text-xs font-mono px-2 py-0.5 rounded">GET</span>
              <code class="text-sm font-mono text-zinc-300">/api/v1/events</code>
            </div>
            <span class="text-xs text-zinc-500 font-mono">Admin Only</span>
          </div>
          <div class="p-4 space-y-2">
            <p class="text-sm text-zinc-400">Server-Sent Events connection pipe. Streams real-time notifications about incoming and updated feedback items directly to the admin dashboard.</p>
          </div>
        </div>
      </div>
    </section>
  </main>

  <footer class="border-t border-zinc-800 pt-8 mt-16 text-center text-xs text-zinc-500 font-mono">
    FeedbackFlow Spec © 2026
  </footer>
</body>
</html>
  `;

  return new Response(html, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
