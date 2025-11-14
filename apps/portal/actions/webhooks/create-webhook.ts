'use server';

import { revalidateTag } from 'next/cache';

import { prisma } from '@workspace/database/client';

import { authSpaceActionClient } from '~/actions/safe-action';
import { Caching, SpaceCacheKey } from '~/data/caching';
import { createWebhookSchema } from '~/schemas/webhooks/create-webhook-schema';

export const createWebhook = authSpaceActionClient
  .metadata({ actionName: 'createWebhook' })
  .inputSchema(createWebhookSchema)
  .action(async ({ parsedInput, ctx }) => {
    await prisma.webhook.create({
      data: {
        spaceId: ctx.space.id,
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
