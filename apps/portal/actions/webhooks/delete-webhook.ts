'use server';

import { revalidateTag } from 'next/cache';

import { NotFoundError } from '@workspace/common/errors';
import { prisma } from '@workspace/database/client';

import { authSpaceActionClient } from '~/actions/safe-action';
import { Caching, SpaceCacheKey } from '~/data/caching';
import { deleteWebhookSchema } from '~/schemas/webhooks/delete-webhook-schema';

export const deleteWebhook = authSpaceActionClient
  .metadata({ actionName: 'deleteWebhook' })
  .inputSchema(deleteWebhookSchema)
  .action(async ({ parsedInput, ctx }) => {
    const count = await prisma.webhook.count({
      where: {
        spaceId: ctx.space.id,
        id: parsedInput.id
      }
    });
    if (count < 1) {
      throw new NotFoundError('Webhook not found');
    }

    await prisma.webhook.delete({
      where: { id: parsedInput.id },
      select: {
        id: true // SELECT NONE
      }
    });

    revalidateTag(Caching.createSpaceTag(SpaceCacheKey.Webhooks, ctx.space.id));
  });
