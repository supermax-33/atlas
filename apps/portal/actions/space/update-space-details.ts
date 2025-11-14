'use server';

import { revalidateTag } from 'next/cache';

import { BillingProvider } from '@workspace/billing/provider';
import { prisma } from '@workspace/database/client';

import { authSpaceActionClient } from '~/actions/safe-action';
import { Caching, SpaceCacheKey, UserCacheKey } from '~/data/caching';
import { updateSpaceDetailsSchema } from '~/schemas/space/update-space-details-schema';

export const updateSpaceDetails = authSpaceActionClient
  .metadata({ actionName: 'updateSpaceDetails' })
  .inputSchema(updateSpaceDetailsSchema)
  .action(async ({ parsedInput, ctx }) => {
    await prisma.space.update({
      where: { id: ctx.space.id },
      data: {
        name: parsedInput.name
      },
      select: {
        id: true // SELECT NONE
      }
    });

    if (ctx.space.name !== parsedInput.name) {
      if (ctx.space.billingCustomerId) {
        try {
          await BillingProvider.updateCustomerName({
            customerId: ctx.space.billingCustomerId,
            name: parsedInput.name
          });
        } catch (e) {
          console.error(e);
        }
      } else {
        console.warn('Billing customer ID is missing');
      }
    }

    for (const membership of ctx.space.memberships) {
      revalidateTag(
        Caching.createUserTag(UserCacheKey.Spaces, membership.userId)
      );
    }

    revalidateTag(
      Caching.createSpaceTag(SpaceCacheKey.SpaceDetails, ctx.space.id)
    );
  });
