'use server';

import { revalidateTag } from 'next/cache';

import { ForbiddenError, NotFoundError } from '@workspace/common/errors';
import { prisma } from '@workspace/database/client';

import { authSpaceActionClient } from '~/actions/safe-action';
import { Caching, SpaceCacheKey, UserCacheKey } from '~/data/caching';
import { changeRoleSchema } from '~/schemas/members/change-role-schema';

export const changeRole = authSpaceActionClient
  .metadata({ actionName: 'changeRole' })
  .inputSchema(changeRoleSchema)
  .action(async ({ parsedInput, ctx }) => {
    const membership = await prisma.membership.findFirst({
      where: {
        userId: parsedInput.id,
        spaceId: ctx.space.id
      },
      select: { isOwner: true }
    });
    if (!membership) {
      throw new NotFoundError('Membership not found.');
    }
    if (membership.isOwner) {
      throw new ForbiddenError('Owners have to be admin.');
    }

    await prisma.membership.updateMany({
      where: { userId: parsedInput.id },
      data: { role: parsedInput.role }
    });

    revalidateTag(Caching.createSpaceTag(SpaceCacheKey.Members, ctx.space.id));
    revalidateTag(
      Caching.createUserTag(UserCacheKey.PersonalDetails, parsedInput.id)
    );
  });
