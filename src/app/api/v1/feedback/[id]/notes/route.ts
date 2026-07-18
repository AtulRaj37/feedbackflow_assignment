import { NextRequest } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import { authenticateAdmin } from '@/lib/auth-helper';
import { createSuccessResponse, createErrorResponse } from '@/lib/api-response';
import { NoteCreateInputSchema } from '@/lib/schemas';
import { logger } from '@/lib/logger';

const uuidSchema = z.string().uuid();

// Admin-only: Log internal review notes on feedback tickets
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const admin = await authenticateAdmin(request);
  if (!admin) {
    return createErrorResponse('UNAUTHORIZED', 'Access denied. Administrator session required.', [], 401);
  }

  const { id: feedbackId } = params;

  // Validate UUID to prevent PostgreSQL driver format exceptions
  if (!uuidSchema.safeParse(feedbackId).success) {
    return createErrorResponse('INVALID_ID', 'The provided feedback ID is not a valid UUID format.', [], 400);
  }

  let body;
  try {
    body = await request.json();
  } catch (error) {
    return createErrorResponse('INVALID_JSON', 'Malformed or empty JSON payload.', [], 400);
  }

  try {
    const result = NoteCreateInputSchema.safeParse(body);

    if (!result.success) {
      return createErrorResponse('VALIDATION_ERROR', 'Validation failed for note content.', result.error.errors, 400);
    }

    const { content } = result.data;

    // Verify parent feedback ticket exists
    const feedbackExists = await prisma.feedback.findUnique({
      where: { id: feedbackId },
    });

    if (!feedbackExists) {
      return createErrorResponse('NOT_FOUND', `Feedback with ID "${feedbackId}" was not found.`, [], 404);
    }

    // Create internal audit note
    const note = await prisma.note.create({
      data: {
        content,
        feedbackId,
        adminId: admin.id,
      },
      include: {
        admin: {
          select: {
            username: true,
          },
        },
      },
    });

    logger.info({ noteId: note.id, feedbackId, adminId: admin.id }, 'Internal audit note added to feedback');

    return createSuccessResponse(note, 201);
  } catch (error) {
    logger.error({ error, feedbackId }, 'POST note route error occurred');
    return createErrorResponse('INTERNAL_SERVER_ERROR', 'Failed to append internal note.', [], 500);
  }
}
