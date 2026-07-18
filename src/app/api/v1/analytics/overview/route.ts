import { NextRequest } from 'next/server';
import { prisma } from '@/lib/db';
import { authenticateAdmin } from '@/lib/auth-helper';
import { createSuccessResponse, createErrorResponse } from '@/lib/api-response';
import { logger } from '@/lib/logger';

export const dynamic = 'force-dynamic';

// Admin-only: Fetch summary dashboard analytics
export async function GET(request: NextRequest) {
  const admin = await authenticateAdmin(request);
  if (!admin) {
    return createErrorResponse('UNAUTHORIZED', 'Access denied. Administrator session required.', [], 401);
  }

  try {
    // Perform robust counting queries in a transaction
    const [
      totalCount,
      bugCount,
      featureCount,
      inquiryCount,
      otherCount,
      inboxCount,
      triagedCount,
      progressCount,
      resolvedCount,
      archivedCount,
      positiveCount,
      neutralCount,
      negativeCount,
      averageUrgency,
    ] = await prisma.$transaction([
      prisma.feedback.count(),
      prisma.feedback.count({ where: { category: 'bug' } }),
      prisma.feedback.count({ where: { category: 'feature' } }),
      prisma.feedback.count({ where: { category: 'inquiry' } }),
      prisma.feedback.count({ where: { category: 'other' } }),
      prisma.feedback.count({ where: { status: 'INBOX' } }),
      prisma.feedback.count({ where: { status: 'TRIAGED' } }),
      prisma.feedback.count({ where: { status: 'IN_PROGRESS' } }),
      prisma.feedback.count({ where: { status: 'RESOLVED' } }),
      prisma.feedback.count({ where: { status: 'ARCHIVED' } }),
      prisma.feedback.count({ where: { sentimentLabel: 'positive' } }),
      prisma.feedback.count({ where: { sentimentLabel: 'neutral' } }),
      prisma.feedback.count({ where: { sentimentLabel: 'negative' } }),
      prisma.feedback.aggregate({
        _avg: {
          urgencyScore: true,
        },
      }),
    ]);

    const categories = {
      bug: bugCount,
      feature: featureCount,
      inquiry: inquiryCount,
      other: otherCount,
    };

    const statuses = {
      INBOX: inboxCount,
      TRIAGED: triagedCount,
      IN_PROGRESS: progressCount,
      RESOLVED: resolvedCount,
      ARCHIVED: archivedCount,
    };

    const sentiments = {
      positive: positiveCount,
      neutral: neutralCount,
      negative: negativeCount,
    };

    // Calculate Close-Loop Rate: % resolved from inbox
    const loopCloseRate = totalCount > 0 ? Math.round((resolvedCount / totalCount) * 100) : 0;

    return createSuccessResponse({
      totalCount,
      categories,
      statuses,
      sentiments,
      loopCloseRate,
      averageUrgency: Math.round(averageUrgency._avg.urgencyScore || 0),
    });
  } catch (error) {
    logger.error({ error }, 'GET analytics overview route failure');
    return createErrorResponse('INTERNAL_SERVER_ERROR', 'Failed to calculate overview analytics.', [], 500);
  }
}
