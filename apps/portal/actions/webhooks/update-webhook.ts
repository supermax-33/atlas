'use server';

import { revalidateTag } from 'next/cache';

import { NotFoundError } from '@workspace/common/errors';
import { prisma } from '@workspace/database/client';

import { authSpaceActionClient } from '~/actions/safe-action';
import { Caching, SpaceCacheKey } from '~/data/caching';
import { updateWebhookSchema } from '~/schemas/webhooks/update-webhook-schema';

export const updateWebhook = authSpaceActionClient
  .metadata({ actionName: 'updateWebhook' })
  .inputSchema(updateWebhookSchema)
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

    await prisma.webhook.update({
      where: {
        id: parsedInput.id,
        spaceId: ctx.space.id
      },
      data: {
        url: parsedInput.url,
        triggers: parsedInput.triggers ? parsedInput.triggers : [],
        secret: parsedInput.secret ? parsedInput.secret : null
      },
      select: {
        id: true // SELECT NONE
      }
    });

    revalidateTag(Caching.createSpaceTag(SpaceCacheKey.Webhooks, ctx.space.id));
  });
