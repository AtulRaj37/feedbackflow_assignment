import { NextRequest } from 'next/server';
import { prisma } from '@/lib/db';
import { authenticateAdmin } from '@/lib/auth-helper';
import { createSuccessResponse, createErrorResponse } from '@/lib/api-response';
import { isRateLimited } from '@/lib/rate-limiter';
import { FeedbackCreateInputSchema } from '@/lib/schemas';
import { analyzeFeedback } from '@/services/feedback.service';
import { broadcastSSEEvent } from '@/lib/sse';
import { logger } from '@/lib/logger';

// Public endpoint: Submit new feedback
export async function POST(request: NextRequest) {
  const ip = request.headers.get('x-forwarded-for') || '127.0.0.1';

  // Rate Limiting: Max 10 submissions per 15 minutes per IP
  if (isRateLimited(ip, 10, 900000)) {
    logger.warn({ ip }, 'Feedback submit blocked: Rate limit exceeded');
    return createErrorResponse('RATE_LIMIT_EXCEEDED', 'Too many feedback submissions. Please try again later.', [], 429);
  }

  let body;
  try {
    body = await request.json();
  } catch (error) {
    return createErrorResponse('INVALID_JSON', 'Malformed or empty JSON payload.', [], 400);
  }

  try {
    const result = FeedbackCreateInputSchema.safeParse(body);

    if (!result.success) {
      return createErrorResponse('VALIDATION_ERROR', 'Validation failed for submission.', result.error.errors, 400);
    }

    const { category, comment, rating, title, reporterName, reporterEmail } = result.data;
    const userAgent = request.headers.get('user-agent') || 'unknown';

    // Call service to run sentiment and priority urgency algorithms
    const { sentimentScore, sentimentLabel, urgencyScore } = analyzeFeedback(comment, rating, category);

    // Save to Database
    const feedback = await prisma.feedback.create({
      data: {
        category,
        title,
        comment,
        rating,
        sentimentScore,
        sentimentLabel,
        urgencyScore,
        reporterName: reporterName || null,
        reporterEmail: reporterEmail || null,
        clientIp: ip,
        userAgent,
        status: 'INBOX', 
      },
    });

    logger.info({ feedbackId: feedback.id, urgencyScore }, 'New customer feedback submitted successfully');

    // Broadcast event over Server-Sent Events stream to update admin boards instantly
    broadcastSSEEvent({
      event: 'NEW_FEEDBACK',
      payload: feedback,
    });

    return createSuccessResponse(feedback, 201);
  } catch (error) {
    logger.error({ error }, 'POST Feedback route error occurred');
    return createErrorResponse('INTERNAL_SERVER_ERROR', 'Failed to record feedback.', [], 500);
  }
}

// Admin-only endpoint: Fetch and filter triage queue
export async function GET(request: NextRequest) {
  const admin = await authenticateAdmin(request);
  if (!admin) {
    return createErrorResponse('UNAUTHORIZED', 'Access denied. Administrator session required.', [], 401);
  }

  try {
    const { searchParams } = request.nextUrl;
    
    // Parse pagination parameters
    const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10));
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') || '20', 10)));
    const skip = (page - 1) * limit;

    // Filter properties
    const category = searchParams.get('category') || undefined;
    const status = searchParams.get('status') || undefined;
    const sentiment = searchParams.get('sentiment') || undefined;
    const search = searchParams.get('search') || undefined;

    // Construct DB filter query
    const where: any = {};
    if (category) where.category = category;
    if (status) where.status = status;
    if (sentiment) where.sentimentLabel = sentiment;
    if (search) {
      where.comment = {
        contains: search,
        mode: 'insensitive', // Case-insensitive matching in Postgres
      };
    }

    // Run parallel counts and records queries in a Prisma Transaction
    const [items, total] = await prisma.$transaction([
      prisma.feedback.findMany({
        where,
        skip,
        take: limit,
        orderBy: [
          { status: 'asc' }, // Place INBOX items first
          { urgencyScore: 'desc' }, // Order by urgency score descending
          { createdAt: 'desc' },
        ],
        include: {
          _count: {
            select: { notes: true },
          },
        },
      }),
      prisma.feedback.count({ where }),
    ]);

    return createSuccessResponse({
      items,
      total,
      page,
      limit,
    });
  } catch (error) {
    logger.error({ error }, 'GET Feedback route error occurred');
    return createErrorResponse('INTERNAL_SERVER_ERROR', 'Failed to retrieve feedback.', [], 500);
  }
}
