'use server';

import { revalidateTag } from 'next/cache';

import { sendInvitationRequest } from '@workspace/auth/invitations';
import { NotFoundError, PreConditionError } from '@workspace/common/errors';
import { InvitationStatus } from '@workspace/database';
import { prisma } from '@workspace/database/client';

import { authSpaceActionClient } from '~/actions/safe-action';
import { Caching, SpaceCacheKey } from '~/data/caching';
import { resendInvitationSchema } from '~/schemas/invitations/resend-invitation-schema';

export const resendInvitation = authSpaceActionClient
  .metadata({ actionName: 'resendInvitation' })
  .inputSchema(resendInvitationSchema)
  .action(async ({ parsedInput, ctx }) => {
    const invitation = await prisma.invitation.findFirst({
      where: {
        id: parsedInput.id,
        spaceId: ctx.space.id
      },
      select: {
        email: true,
        token: true,
        status: true
      }
    });
    if (!invitation) {
      throw new NotFoundError('Invitation not found');
    }
    if (invitation.status === InvitationStatus.ACCEPTED) {
      throw new PreConditionError('Invitation already accepted');
    }
    if (invitation.status === InvitationStatus.REVOKED) {
      throw new PreConditionError('Invitation was revoked');
    }

    await sendInvitationRequest({
      email: invitation.email,
      spaceName: ctx.space.name,
      invitedByEmail: ctx.session.user.email,
      invitedByName: ctx.session.user.name,
      token: invitation.token,
      invitationId: parsedInput.id,
      spaceId: ctx.space.id
    });

    revalidateTag(
      Caching.createSpaceTag(SpaceCacheKey.Invitations, ctx.space.id)
    );
  });
