import { NextRequest } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import { comparePassword, generateToken } from '@/lib/auth';
import { createSuccessResponse, createErrorResponse } from '@/lib/api-response';
import { isRateLimited } from '@/lib/rate-limiter';
import { logger } from '@/lib/logger';

const loginSchema = z.object({
  username: z.string().min(3),
  password: z.string().min(6),
});

export async function POST(request: NextRequest) {
  const ip = request.headers.get('x-forwarded-for') || '127.0.0.1';
  
  // Rate-limiting check: max 5 login attempts per minute per IP
  if (isRateLimited(ip, 5, 60000)) {
    logger.warn({ ip }, 'Login blocked: Rate limit exceeded');
    return createErrorResponse('RATE_LIMIT_EXCEEDED', 'Too many login attempts. Please wait a minute.', [], 429);
  }

  let body;
  try {
    body = await request.json();
  } catch (error) {
    return createErrorResponse('INVALID_JSON', 'Malformed or empty JSON payload.', [], 400);
  }

  try {
    const result = loginSchema.safeParse(body);

    if (!result.success) {
      return createErrorResponse('VALIDATION_ERROR', 'Invalid credentials provided.', result.error.errors, 400);
    }

    const { username, password } = result.data;

    // Find administrator
    const admin = await prisma.admin.findUnique({
      where: { username },
    });

    if (!admin) {
      logger.warn({ username, ip }, 'Login failed: Account not found');
      return createErrorResponse('UNAUTHORIZED', 'Invalid username or password.', [], 401);
    }

    // Compare passwords
    const isValid = await comparePassword(password, admin.passwordHash);
    if (!isValid) {
      logger.warn({ username, ip }, 'Login failed: Incorrect password');
      return createErrorResponse('UNAUTHORIZED', 'Invalid username or password.', [], 401);
    }

    // Create session token
    const token = await generateToken(admin.id, admin.username);

    logger.info({ username: admin.username, adminId: admin.id, ip }, 'Administrator logged in successfully');

    // Create standard envelope response
    const response = createSuccessResponse({
      id: admin.id,
      username: admin.username,
    });

    // Set secure cookie. Expiry: 15 minutes (900 seconds)
    response.cookies.set({
      name: 'feedbackflow_session',
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 900, 
    });

    return response;
  } catch (error) {
    logger.error({ error }, 'Login endpoint error occurred');
    return createErrorResponse('INTERNAL_SERVER_ERROR', 'An unexpected error occurred during authorization.', [], 500);
  }
}
