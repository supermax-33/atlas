'use server';

import { revalidateTag } from 'next/cache';

import { isSpaceAdmin, isSpaceOwner } from '@workspace/auth/permissions';
import { ForbiddenError } from '@workspace/common/errors';
import { prisma } from '@workspace/database/client';

import { authSpaceActionClient } from '~/actions/safe-action';
import { Caching, SpaceCacheKey, UserCacheKey } from '~/data/caching';
import { transferOwnershipSchema } from '~/schemas/members/transfer-ownership-schema';

export const transferOwnership = authSpaceActionClient
  .metadata({ actionName: 'transferOwnership' })
  .inputSchema(transferOwnershipSchema)
  .action(async ({ parsedInput, ctx }) => {
    if (ctx.session.user.id === parsedInput.targetId) {
      throw new ForbiddenError("You can't transfer ownership on yoursef.");
    }

    const currentUserIsOwner = await isSpaceOwner(
      ctx.session.user.id,
      ctx.space.id
    );
    if (!currentUserIsOwner) {
      throw new ForbiddenError('Only owners can transfer ownership.');
    }

    const targetUserIsAdmin = await isSpaceAdmin(
      parsedInput.targetId,
      ctx.space.id
    );
    if (!targetUserIsAdmin) {
      throw new ForbiddenError('Only admins can become owners.');
    }

    await prisma.$transaction([
      prisma.membership.updateMany({
        where: {
          userId: ctx.session.user.id,
          spaceId: ctx.space.id
        },
        data: { isOwner: false }
      }),
      prisma.membership.updateMany({
        where: {
          userId: parsedInput.targetId,
          spaceId: ctx.space.id
        },
        data: { isOwner: true }
      })
    ]);

    revalidateTag(
      Caching.createUserTag(UserCacheKey.Profile, ctx.session.user.id)
    );
    revalidateTag(
      Caching.createUserTag(UserCacheKey.Profile, parsedInput.targetId)
    );
    revalidateTag(
      Caching.createUserTag(UserCacheKey.Spaces, ctx.session.user.id)
    );
    revalidateTag(
      Caching.createUserTag(UserCacheKey.Spaces, parsedInput.targetId)
    );
    revalidateTag(Caching.createSpaceTag(SpaceCacheKey.Members, ctx.space.id));
    revalidateTag(
      Caching.createUserTag(UserCacheKey.PersonalDetails, parsedInput.targetId)
    );
  });
