'use server';

import { revalidateTag } from 'next/cache';
import { redirect } from 'next/navigation';

import { isSpaceAdmin } from '@workspace/auth/permissions';
import { adjustSeats } from '@workspace/billing/seats';
import { ForbiddenError, NotFoundError } from '@workspace/common/errors';
import { prisma } from '@workspace/database/client';
import { routes } from '@workspace/routes';

import { authSpaceActionClient } from '~/actions/safe-action';
import { Caching, SpaceCacheKey, UserCacheKey } from '~/data/caching';
import { removeMemberSchema } from '~/schemas/members/remove-member-schema';

export const removeMember = authSpaceActionClient
  .metadata({ actionName: 'removeMember' })
  .inputSchema(removeMemberSchema)
  .action(async ({ parsedInput, ctx }) => {
    const isLeaving = ctx.session.user.id === parsedInput.id;
    if (!isLeaving) {
      const currentUserIsAdmin = await isSpaceAdmin(
        ctx.session.user.id,
        ctx.space.id
      );
      if (!currentUserIsAdmin) {
        throw new ForbiddenError('Insufficient permissions');
      }
    }

    const membership = await prisma.membership.findFirst({
      where: {
        spaceId: ctx.space.id,
        userId: parsedInput.id
      },
      select: {
        id: true,
        role: true,
        isOwner: true,
        user: {
          select: {
            email: true
          }
        }
      }
    });
    if (!membership) {
      throw new NotFoundError('Membership not found');
    }
    if (membership.isOwner) {
      throw new ForbiddenError('Owners cannot be removed.');
    }

    await prisma.$transaction([
      prisma.verificationToken.deleteMany({
        where: { identifier: membership.user.email! }
      }),
      prisma.membership.deleteMany({
        where: { id: membership.id }
      })
    ]);

    revalidateTag(Caching.createSpaceTag(SpaceCacheKey.Members, ctx.space.id));

    revalidateTag(Caching.createUserTag(UserCacheKey.Profile, parsedInput.id));
    revalidateTag(Caching.createUserTag(UserCacheKey.Spaces, parsedInput.id));

    try {
      await adjustSeats(ctx.space.id);
    } catch (e) {
      console.error(e);
    }

    if (isLeaving) {
      redirect(routes.portal.spaces.Index);
    }
  });
