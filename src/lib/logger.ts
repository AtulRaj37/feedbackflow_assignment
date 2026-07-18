import pino from 'pino';

const isDev = process.env.NODE_ENV === 'development';

export const logger = pino({
  level: process.env.LOG_LEVEL || (isDev ? 'debug' : 'info'),
  // Note: Avoid transports inside Next.js App Router worker contexts.
  // Outputs raw JSON streams directly to stdout.
});

export default logger;
