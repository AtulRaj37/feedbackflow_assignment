# Engineering Decision Log

Here are the notes documenting my technical choices, architecture decisions, and some of the trade-offs I made while building FeedbackFlow for the Acowale Machine Test.

---

### 1. Why did you choose this technology stack?
Honestly, I went with **Next.js 14 (App Router)** because dealing with separate repos for the frontend and backend for a machine test is usually a headache. Next.js gives me the API routes and the React frontend in one place, which completely bypasses CORS issues. I paired it with **Tailwind CSS** because it lets me build a custom, premium-looking monochrome UI fast without having to fight against a heavy component library like Material UI. I also threw in **TanStack Query** to handle the data fetching—it's just the best way to handle background syncing.

### 2. Why did you choose this database?
I chose **PostgreSQL** because customer feedback data is inherently relational. You have tickets, admin users, statuses, and notes—mapping those with proper SQL constraints just makes sense and prevents orphaned data. I added **Prisma ORM** on top because I hate writing raw SQL when I don't have to, and Prisma's end-to-end type safety catches a ton of bugs before you even hit save.

### 3. Why did you structure your application this way?
I tried to keep it modular rather than just dumping everything into a massive `components` folder. The `/src/app` directory is strictly for Next.js routing and API endpoints. Generic UI stuff lives in `/src/components`, and the heavier logic (like the sentiment analysis engine) is tucked away in `/src/services`. It keeps the React components clean and makes the business logic easier to test.

### 4. What trade-offs did you make due to time constraints?
The biggest trade-off was skipping Redis. I built an in-memory Token Bucket for rate limiting and used stateless JWTs for authentication. It works great for a single-node deployment (and makes the Docker setup super simple), but it wouldn't scale horizontally right out of the box. Also, instead of pulling in a heavy charting library like Recharts or Chart.js, I just hand-coded some native SVG charts. It saved bundle size but took a bit of math to get right.

### 5. What would you improve if you had one more week?
I'd rip out the Server-Sent Events (SSE) and replace them with a full WebSocket gateway. SSE is great for one-way data (server to client), but WebSockets would let me build features like "Admin is typing..." presence indicators. I'd also probably swap out my basic dictionary-based sentiment analyzer for an actual LLM or vector-based classifier to get better accuracy on sarcasm or mixed reviews.

### 6. What was the most difficult technical challenge you faced?
Getting the Server-Sent Events (SSE) to play nicely with the React Query cache. When a new ticket comes in via the SSE stream, I had to figure out how to softly update the cache without tearing down the entire list and resetting the admin's scroll position. Doing non-destructive cache mutations manually was a bit tricky to get perfectly smooth.

### 7. Which AI tools did you use?
I used ChatGPT (GPT-4o) alongside Cursor for the bulk of the workflow.

### 8. Share one instance where AI helped you.
The SVG charts! Writing the raw trigonometry to calculate the SVG `path` arcs for the circular sentiment dials would have taken me hours of trial and error. I just described the dial I wanted to the AI, and it spat out the exact `d=` path coordinates I needed. Huge time saver.

### 9. Share one instance where you disagreed with AI and why.
When I was setting up the real-time feed, the AI kept pushing me to install `socket.io` and set up a WebSocket server. I pushed back and told it to write an SSE (Server-Sent Events) implementation instead. WebSockets are overkill for a dashboard where data only flows one way (server to browser). SSE works over standard HTTP, so you don't have to deal with protocol upgrades or load balancer headaches.

### 10. What would break first if this application suddenly had 100,000 users?
The database connections. At 100,000 concurrent users, Postgres would run out of connections and lock up because I didn't set up a connection pooler like PgBouncer. Also, the in-memory rate limiter would probably eat up all the Node process memory. We'd need to shift the rate limiting to Redis immediately.

### 11. What is one thing in this assignment that you would improve, change, or challenge?
I'd challenge the idea that a dashboard alone solves the feedback problem. If I were building this for real, the most important feature would be closing the loop—building a webhook or email system that automatically notifies the customer when an admin changes their ticket status from "Pending" to "Resolved." 
