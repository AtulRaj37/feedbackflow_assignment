import { z } from 'zod';

const envSchema = z.object({
  PORT: z.string().transform((v) => parseInt(v, 10)).default('3000'),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  DATABASE_URL: z.string().url({ message: 'DATABASE_URL must be a valid PostgreSQL connection string' }),
  JWT_SECRET: z.string().min(8, { message: 'JWT_SECRET must be at least 8 characters long' }),
  CORS_ORIGIN: z.string().url().default('http://localhost:3000'),
  ADMIN_USERNAME: z.string().min(3).default('admin@feedbackflow.dev'),
  ADMIN_PASSWORD: z.string().min(6).default('admin123'),
});

const result = envSchema.safeParse(process.env);

if (!result.success) {
  const errors = result.error.format();
  console.error('❌ CRITICAL ENVIRONMENT CONFIGURATION ERROR:');
  console.error(JSON.stringify(errors, null, 2));
  throw new Error('Missing or invalid environment variables. Server initialization aborted.');
}

export const env = result.data;
