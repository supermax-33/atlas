'use server';

import { revalidateTag } from 'next/cache';

import {
  checkIfCanInvite,
  createInvitation,
  sendInvitationRequest
} from '@workspace/auth/invitations';
import { isSpaceAdmin } from '@workspace/auth/permissions';
import { ForbiddenError, PreConditionError } from '@workspace/common/errors';
import { Role } from '@workspace/database';

import { authSpaceActionClient } from '~/actions/safe-action';
import { Caching, SpaceCacheKey } from '~/data/caching';
import { sendInvitationSchema } from '~/schemas/invitations/send-invitation-schema';

export const sendInvitation = authSpaceActionClient
  .metadata({ actionName: 'sendInvitation' })
  .inputSchema(sendInvitationSchema)
  .action(async ({ parsedInput, ctx }) => {
    if (parsedInput.role === Role.ADMIN) {
      const currentUserIsAdmin = await isSpaceAdmin(
        ctx.session.user.id,
        ctx.space.id
      );
      if (!currentUserIsAdmin) {
        throw new ForbiddenError('Insufficient permissions');
      }
    }

    const canInvite = await checkIfCanInvite(parsedInput.email, ctx.space.id);
    if (!canInvite) {
      throw new PreConditionError('Already member or invited');
    }

    const invitation = await createInvitation(
      parsedInput.email,
      parsedInput.role,
      ctx.space.id
    );

    revalidateTag(
      Caching.createSpaceTag(SpaceCacheKey.Invitations, ctx.space.id)
    );

    await sendInvitationRequest({
      email: parsedInput.email,
      spaceName: ctx.space.name,
      invitedByEmail: ctx.session.user.email,
      invitedByName: ctx.session.user.name,
      token: invitation.token,
      invitationId: invitation.id,
      spaceId: ctx.space.id
    });
  });
