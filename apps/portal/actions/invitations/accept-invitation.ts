'use server';

import { revalidateTag } from 'next/cache';
import { redirect } from 'next/navigation';

import { adjustSeats } from '@workspace/billing/seats';
import { NotFoundError, PreConditionError } from '@workspace/common/errors';
import { InvitationStatus } from '@workspace/database';
import { prisma } from '@workspace/database/client';
import { replaceSpaceSlug, routes } from '@workspace/routes';

import { authActionClient } from '~/actions/safe-action';
import { Caching, SpaceCacheKey, UserCacheKey } from '~/data/caching';
import { acceptInvitationSchema } from '~/schemas/invitations/accept-invitation-schema';

export const acceptInvitation = authActionClient
  .metadata({ actionName: 'acceptInvitation' })
  .inputSchema(acceptInvitationSchema)
  .action(async ({ parsedInput, ctx }) => {
    const invitation = await prisma.invitation.findFirst({
      where: { id: parsedInput.invitationId },
      select: {
        status: true,
        email: true,
        role: true,
        spaceId: true
      }
    });
    if (!invitation) {
      throw new NotFoundError('Invitation not found');
    }
    if (invitation.status === InvitationStatus.REVOKED) {
      throw new PreConditionError('Invitation was revoked');
    }
    if (invitation.status === InvitationStatus.ACCEPTED) {
      throw new PreConditionError('Invitation was already accepted');
    }
    const normalizedEmail = invitation.email.toLowerCase();
    if (normalizedEmail !== ctx.session.user.email) {
      throw new PreConditionError('Email does not match');
    }
    const space = await prisma.space.findFirst({
      where: { id: invitation.spaceId },
      select: { slug: true }
    });
    if (!space) {
      throw new NotFoundError('Space not found');
    }

    await prisma.$transaction([
      prisma.invitation.updateMany({
        where: { id: parsedInput.invitationId },
        data: { status: InvitationStatus.ACCEPTED }
      }),
      prisma.membership.create({
        data: {
          spaceId: invitation.spaceId,
          userId: ctx.session.user.id,
          role: invitation.role
        },
        select: {
          id: true // SELECT NONE
        }
      })
    ]);

    try {
      await adjustSeats(invitation.spaceId);
    } catch (e) {
      console.error(e);
    }

    revalidateTag(
      Caching.createSpaceTag(SpaceCacheKey.Members, invitation.spaceId)
    );
    revalidateTag(
      Caching.createSpaceTag(SpaceCacheKey.Invitations, invitation.spaceId)
    );
    revalidateTag(
      Caching.createUserTag(UserCacheKey.Spaces, ctx.session.user.id)
    );

    return redirect(
      replaceSpaceSlug(routes.portal.spaces.slug.Home, space.slug)
    );
  });
