import { NextRequest } from 'next/server';
import { createSuccessResponse, createErrorResponse } from '@/lib/api-response';
import { logger } from '@/lib/logger';
import { authenticateAdmin } from '@/lib/auth-helper';

export async function POST(request: NextRequest) {
  try {
    const admin = await authenticateAdmin(request);
    
    if (admin) {
      logger.info({ username: admin.username, adminId: admin.id }, 'Administrator logged out');
    }

    const response = createSuccessResponse({ message: 'Session closed successfully' });

    // Expire the session cookie immediately
    response.cookies.set({
      name: 'feedbackflow_session',
      value: '',
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 0,
    });

    return response;
  } catch (error) {
    logger.error({ error }, 'Logout endpoint error occurred');
    return createErrorResponse('INTERNAL_SERVER_ERROR', 'An unexpected error occurred during logout.', [], 500);
  }
}
