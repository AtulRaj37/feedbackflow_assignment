import { NextRequest } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import { authenticateAdmin } from '@/lib/auth-helper';
import { createSuccessResponse, createErrorResponse } from '@/lib/api-response';
import { FeedbackStatusUpdateInputSchema } from '@/lib/schemas';
import { broadcastSSEEvent } from '@/lib/sse';
import { logger } from '@/lib/logger';

const uuidSchema = z.string().uuid();

// Admin-only: Fetch specific feedback item details with notes timeline
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const admin = await authenticateAdmin(request);
  if (!admin) {
    return createErrorResponse('UNAUTHORIZED', 'Access denied. Administrator session required.', [], 401);
  }

  const { id } = params;

  // Validate UUID to prevent PostgreSQL driver format exceptions
  if (!uuidSchema.safeParse(id).success) {
    return createErrorResponse('INVALID_ID', 'The provided ID is not a valid UUID format.', [], 400);
  }

  try {
    const feedback = await prisma.feedback.findUnique({
      where: { id },
      include: {
        notes: {
          orderBy: {
            createdAt: 'asc',
          },
          include: {
            admin: {
              select: {
                username: true,
              },
            },
          },
        },
      },
    });

    if (!feedback) {
      return createErrorResponse('NOT_FOUND', `Feedback with ID "${id}" was not found.`, [], 404);
    }

    return createSuccessResponse(feedback);
  } catch (error) {
    logger.error({ error, feedbackId: id }, 'GET feedback detail route error occurred');
    return createErrorResponse('INTERNAL_SERVER_ERROR', 'Failed to retrieve feedback details.', [], 500);
  }
}

// Admin-only: Update resolution status of specific feedback item
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const admin = await authenticateAdmin(request);
  if (!admin) {
    return createErrorResponse('UNAUTHORIZED', 'Access denied. Administrator session required.', [], 401);
  }

  const { id } = params;

  // Validate UUID to prevent PostgreSQL driver format exceptions
  if (!uuidSchema.safeParse(id).success) {
    return createErrorResponse('INVALID_ID', 'The provided ID is not a valid UUID format.', [], 400);
  }

  let body;
  try {
    body = await request.json();
  } catch (error) {
    return createErrorResponse('INVALID_JSON', 'Malformed or empty JSON payload.', [], 400);
  }

  try {
    const result = FeedbackStatusUpdateInputSchema.safeParse(body);

    if (!result.success) {
      return createErrorResponse('VALIDATION_ERROR', 'Validation failed for status update.', result.error.errors, 400);
    }

    const { status } = result.data;

    // Verify feedback exists
    const existingFeedback = await prisma.feedback.findUnique({
      where: { id },
    });

    if (!existingFeedback) {
      return createErrorResponse('NOT_FOUND', `Feedback with ID "${id}" was not found.`, [], 404);
    }

    // Update status
    const updatedFeedback = await prisma.feedback.update({
      where: { id },
      data: { status },
    });

    logger.info({ feedbackId: id, status, adminId: admin.id }, 'Feedback triage status updated');

    // Broadcast status change to connected admin dashboards
    broadcastSSEEvent({
      event: 'STATUS_UPDATED',
      payload: {
        id: updatedFeedback.id,
        status: updatedFeedback.status,
      },
    });

    return createSuccessResponse(updatedFeedback);
  } catch (error) {
    logger.error({ error, feedbackId: id }, 'PATCH feedback status route error occurred');
    return createErrorResponse('INTERNAL_SERVER_ERROR', 'Failed to update feedback status.', [], 500);
  }
}
