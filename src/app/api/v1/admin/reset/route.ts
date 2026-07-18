import { NextRequest } from 'next/server';
import { prisma } from '@/lib/db';
import { authenticateAdmin } from '@/lib/auth-helper';
import { createSuccessResponse, createErrorResponse } from '@/lib/api-response';
import { logger } from '@/lib/logger';
import { analyzeFeedback } from '@/services/feedback.service';

export async function POST(request: NextRequest) {
  const admin = await authenticateAdmin(request);
  if (!admin) {
    return createErrorResponse('UNAUTHORIZED', 'Access denied. Administrator session required.', [], 401);
  }

  try {
    // Perform deletions and insertions in a Prisma Transaction
    await prisma.$transaction(async (tx) => {
      // 1. Clear existing notes and feedbacks (Admin accounts are preserved)
      await tx.note.deleteMany();
      await tx.feedback.deleteMany();

      // 2. Define a set of sample feedback submissions
      const demoFeedbacks = [
        {
          category: 'bug',
          title: 'Database connection pools leaking under peak loads',
          comment: 'We observed database connection pool leaks causing 504 errors on checkout endpoints during our marketing push yesterday. Need to bump pool sizes or clean idle links.',
          rating: 1,
          reporterEmail: 'devops@acme.com',
          reporterName: 'John Devops',
        },
        {
          category: 'feature',
          title: 'Add single sign-on support via SAML / Okta',
          comment: 'Our security compliance team requires Okta SAML integrations for all external support dashboards. Would love to have standard SSO support in settings.',
          rating: 4,
          reporterEmail: 'ciso@enterprise.com',
          reporterName: 'Sarah Chief Security',
        },
        {
          category: 'inquiry',
          title: 'How is the priority urgency index calculated?',
          comment: 'Could your support team clarify what factors are mapped into the urgency score scale? Is it just the ratings, or are comments parsed for negative sentiment keys too?',
          rating: 3,
          reporterEmail: 'support-manager@startup.co',
          reporterName: 'David Support',
        },
        {
          category: 'bug',
          title: 'Mobile navigation hamburger collapses randomly on iOS Chrome',
          comment: 'On iPhone 15 Pro iOS Chrome browser, tapping the sidebar toggle button freezes the page or collapses the drawer immediately before selecting options.',
          rating: 2,
          reporterEmail: 'tester@mobile-qa.net',
          reporterName: 'Alex QA Tester',
        },
        {
          category: 'other',
          title: 'Great product, extremely premium aesthetics',
          comment: 'FeedbackFlow has an extremely beautiful and minimal monochrome UI! The custom SVG charts look incredibly fluid and loading states feel standard.',
          rating: 5,
          reporterEmail: 'designer@pixel-perfect.io',
          reporterName: 'Clara Pixel',
        }
      ];

      // 3. Process each demo feedback with sentiment analyzer and save
      for (const item of demoFeedbacks) {
        const { sentimentScore, sentimentLabel, urgencyScore } = analyzeFeedback(item.comment, item.rating, item.category);

        await tx.feedback.create({
          data: {
            category: item.category,
            title: item.title,
            comment: item.comment,
            rating: item.rating,
            sentimentScore,
            sentimentLabel,
            urgencyScore,
            reporterEmail: item.reporterEmail,
            reporterName: item.reporterName,
            status: 'INBOX',
            clientIp: '127.0.0.1',
            userAgent: 'seed-runner/demo',
          }
        });
      }
    });

    logger.info({ adminId: admin.id }, 'Database feedback demo data reset successfully');

    return createSuccessResponse({ message: 'Demo feedback tickets reset successfully' });
  } catch (error) {
    logger.error({ error }, 'POST admin reset route failure');
    return createErrorResponse('INTERNAL_SERVER_ERROR', 'Failed to reset demo database items.', [], 500);
  }
}
