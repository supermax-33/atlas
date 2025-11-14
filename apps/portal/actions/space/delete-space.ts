'use server';

import { revalidateTag } from 'next/cache';

import { isSpaceOwner } from '@workspace/auth/permissions';
import { BillingProvider } from '@workspace/billing/provider';
import { ForbiddenError } from '@workspace/common/errors';
import { prisma } from '@workspace/database/client';

import { authSpaceActionClient } from '~/actions/safe-action';
import { Caching, UserCacheKey } from '~/data/caching';

export const deleteSpace = authSpaceActionClient
  .metadata({ actionName: 'deleteSpace' })
  .action(async ({ ctx }) => {
    const currentUserIsOwner = await isSpaceOwner(
      ctx.session.user.id,
      ctx.space.id
    );
    if (!currentUserIsOwner) {
      throw new ForbiddenError('Only owners can delete an space.');
    }

    await prisma.$transaction([
      prisma.membership.deleteMany({
        where: { spaceId: ctx.space.id }
      }),
      prisma.space.deleteMany({
        where: { id: ctx.space.id }
      }),
      prisma.spaceLogo.deleteMany({
        where: { spaceId: ctx.space.id }
      })
    ]);

    for (const membership of ctx.space.memberships) {
      revalidateTag(
        Caching.createUserTag(UserCacheKey.Spaces, membership.userId)
      );
      revalidateTag(
        Caching.createUserTag(UserCacheKey.Profile, membership.userId)
      );
    }

    if (ctx.space.billingCustomerId) {
      for (const subscription of ctx.space.subscriptions) {
        try {
          await BillingProvider.cancelSubscription({
            subscriptionId: subscription.id
          });
        } catch (e) {
          console.error(e);
        }
      }
      try {
        await BillingProvider.deleteCustomer({
          customerId: ctx.space.billingCustomerId
        });
      } catch (e) {
        console.error(e);
      }
    }
  });
