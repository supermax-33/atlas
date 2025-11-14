'use server';

import { revalidateTag } from 'next/cache';

import { NotFoundError } from '@workspace/common/errors';
import { prisma } from '@workspace/database/client';

import { authSpaceActionClient } from '~/actions/safe-action';
import { Caching, SpaceCacheKey } from '~/data/caching';
import { deleteInvitationSchema } from '~/schemas/invitations/delete-invitation-schema';

export const deleteInvitation = authSpaceActionClient
  .metadata({ actionName: 'deleteInvitation' })
  .inputSchema(deleteInvitationSchema)
  .action(async ({ parsedInput, ctx }) => {
    const count = await prisma.invitation.count({
      where: {
        spaceId: ctx.space.id,
        id: parsedInput.id
      }
    });
    if (count < 1) {
      throw new NotFoundError('Invitation not found');
    }

    await prisma.invitation.deleteMany({
      where: {
        spaceId: ctx.space.id,
        id: parsedInput.id
      }
    });

    revalidateTag(
      Caching.createSpaceTag(SpaceCacheKey.Invitations, ctx.space.id)
    );
  });
