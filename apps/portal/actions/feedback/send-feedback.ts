'use server';

import { APP_NAME } from '@workspace/common/app';
import { prisma } from '@workspace/database/client';
import { sendFeedbackEmail } from '@workspace/email/send-feedback-email';

import { authSpaceActionClient } from '~/actions/safe-action';
import { env } from '~/env';
import { feedbackCategoryLabels } from '~/lib/labels';
import { sendFeedbackSchema } from '~/schemas/feedback/send-feedback-schema';

export const sendFeedback = authSpaceActionClient
  .metadata({ actionName: 'sendFeedback' })
  .inputSchema(sendFeedbackSchema)
  .action(async ({ parsedInput, ctx }) => {
    await prisma.feedback.create({
      data: {
        category: parsedInput.category,
        message: parsedInput.message,
        spaceId: ctx.space.id,
        userId: ctx.session.user.id
      },
      select: {
        id: true // SELECT NONE
      }
    });

    if (!env.EMAIL_FEEDBACK_INBOX) {
      console.warn('Missing EMAIL_FEEDBACK_INBOX environment variable');
      return;
    }

    await sendFeedbackEmail({
      recipient: env.EMAIL_FEEDBACK_INBOX,
      appName: APP_NAME,
      spaceName: ctx.space.name,
      name: ctx.session.user.name,
      email: ctx.session.user.email,
      category: feedbackCategoryLabels[parsedInput.category],
      message: parsedInput.message
    });
  });
