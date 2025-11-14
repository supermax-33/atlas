'use server';

import { revalidateTag } from 'next/cache';

import { isSpaceAdmin } from '@workspace/auth/permissions';
import { ForbiddenError, NotFoundError } from '@workspace/common/errors';
import { Role } from '@workspace/database';
import { prisma } from '@workspace/database/client';

import { authSpaceActionClient } from '~/actions/safe-action';
import { Caching, SpaceCacheKey } from '~/data/caching';
import { updateInvitationSchema } from '~/schemas/invitations/update-invitation-schema';

export const updateInvitation = authSpaceActionClient
  .metadata({ actionName: 'updateInvitation' })
  .inputSchema(updateInvitationSchema)
  .action(async ({ parsedInput, ctx }) => {
    const invitation = await prisma.invitation.findFirst({
      where: {
        id: parsedInput.id,
        spaceId: ctx.space.id
      },
      select: {
        email: true,
        role: true
      }
    });
    if (!invitation) {
      throw new NotFoundError('Invitation not found');
    }
    if (invitation.role !== Role.ADMIN && parsedInput.role === Role.ADMIN) {
      const currentUserIsAdmin = await isSpaceAdmin(
        ctx.session.user.id,
        ctx.space.id
      );
      if (!currentUserIsAdmin) {
        throw new ForbiddenError('Insufficient permissions');
      }
    }

    await prisma.invitation.update({
      where: { id: parsedInput.id },
      data: { role: parsedInput.role },
      select: {
        id: true // SELECT NONE
      }
    });

    revalidateTag(
      Caching.createSpaceTag(SpaceCacheKey.Invitations, ctx.space.id)
    );
  });
