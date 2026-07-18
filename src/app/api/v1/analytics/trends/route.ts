import { NextRequest } from 'next/server';
import { prisma } from '@/lib/db';
import { authenticateAdmin } from '@/lib/auth-helper';
import { createSuccessResponse, createErrorResponse } from '@/lib/api-response';
import { logger } from '@/lib/logger';

export const dynamic = 'force-dynamic';

// Admin-only: Fetch daily submission volume and sentiment trends for the last 7 days
export async function GET(request: NextRequest) {
  const admin = await authenticateAdmin(request);
  if (!admin) {
    return createErrorResponse('UNAUTHORIZED', 'Access denied. Administrator session required.', [], 401);
  }

  try {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    sevenDaysAgo.setHours(0, 0, 0, 0);

    // Fetch records created in the last 7 days
    const feedbackList = await prisma.feedback.findMany({
      where: {
        createdAt: {
          gte: sevenDaysAgo,
        },
      },
      select: {
        createdAt: true,
        sentimentScore: true,
      },
      orderBy: {
        createdAt: 'asc',
      },
    });

    // Initialize 7 days bucket
    const trendMap = new Map<string, { date: string; count: number; totalSentiment: number }>();
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateKey = d.toISOString().split('T')[0]; // YYYY-MM-DD
      const dateLabel = d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
      trendMap.set(dateKey, { date: dateLabel, count: 0, totalSentiment: 0 });
    }

    // Distribute data points into buckets
    feedbackList.forEach((item) => {
      const dateKey = item.createdAt.toISOString().split('T')[0];
      const bucket = trendMap.get(dateKey);
      if (bucket) {
        bucket.count += 1;
        bucket.totalSentiment += item.sentimentScore;
      }
    });

    // Format output array
    const trends = Array.from(trendMap.values()).map((bucket) => ({
      date: bucket.date,
      count: bucket.count,
      averageSentiment: bucket.count > 0 ? parseFloat((bucket.totalSentiment / bucket.count).toFixed(2)) : 0,
    }));

    return createSuccessResponse(trends);
  } catch (error) {
    logger.error({ error }, 'GET analytics trends route failure');
    return createErrorResponse('INTERNAL_SERVER_ERROR', 'Failed to retrieve analytics trends.', [], 500);
  }
}
