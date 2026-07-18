import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { createSuccessResponse } from '@/lib/api-response';
import { logger } from '@/lib/logger';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    // Audit active PostgreSQL connectivity
    await prisma.$queryRaw`SELECT 1`;
    
    const healthData = {
      status: 'healthy',
      database: 'connected',
      uptime: process.uptime(),
      memory: process.memoryUsage(),
      timestamp: new Date().toISOString(),
    };

    return createSuccessResponse(healthData);
  } catch (error) {
    logger.error({ error }, 'System diagnostic failure occurred');
    
    const unhealthyData = {
      status: 'unhealthy',
      database: 'disconnected',
      uptime: process.uptime(),
      memory: process.memoryUsage(),
      timestamp: new Date().toISOString(),
    };

    return NextResponse.json({
      success: false,
      data: unhealthyData,
      error: {
        code: 'DATABASE_DISCONNECTED',
        message: 'PostgreSQL database connection failed.',
        details: []
      }
    }, { status: 503 });
  }
}
