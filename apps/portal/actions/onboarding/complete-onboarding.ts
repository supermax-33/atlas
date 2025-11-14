'use server';

import { createHash } from 'crypto';
import { revalidateTag } from 'next/cache';
import { v4 } from 'uuid';

import {
  checkIfCanInvite,
  createInvitation,
  sendInvitationRequest
} from '@workspace/auth/invitations';
import { BillingProvider } from '@workspace/billing/provider';
import { adjustSeats } from '@workspace/billing/seats';
import { decodeBase64Image, resizeImage } from '@workspace/common/image';
import type { Maybe } from '@workspace/common/maybe';
import { InvitationStatus, Role, type Prisma } from '@workspace/database';
import { prisma } from '@workspace/database/client';
import {
  getSpaceLogoUrl,
  getUserImageUrl,
  replaceSpaceSlug,
  routes
} from '@workspace/routes';

import { authActionClient } from '~/actions/safe-action';
import { Caching, SpaceCacheKey, UserCacheKey } from '~/data/caching';
import { FileUploadAction } from '~/lib/file-upload';
import {
  completeOnboardingSchema,
  OnboardingStep,
  type CompleteOnboardingSchema
} from '~/schemas/onboarding/complete-onboarding-schema';

type Transaction = Prisma.PrismaPromise<unknown>;

export const completeOnboarding = authActionClient
  .metadata({ actionName: 'completeOnboarding' })
  .inputSchema(completeOnboardingSchema)
  .action(async ({ parsedInput, ctx }) => {
    const transactions: Transaction[] = [];
    const spaceId = v4();
    const userId = ctx.session.user.id;
    const userEmail = ctx.session.user.email.toLowerCase();

    // Handle profile step
    if (parsedInput.activeSteps.includes(OnboardingStep.Profile)) {
      await handleProfileStep(parsedInput.profileStep, userId, transactions);
    }

    // Handle theme step
    // No action required for theme step

    // Handle space step
    if (parsedInput.activeSteps.includes(OnboardingStep.Space)) {
      await handleSpaceStep(
        parsedInput.spaceStep,
        spaceId,
        userEmail,
        userId,
        transactions
      );
    }

    // Handle pending invitations step
    if (parsedInput.activeSteps.includes(OnboardingStep.PendingInvitations)) {
      await handlePendingInvitationsStep(
        parsedInput.pendingInvitationsStep,
        userId,
        userEmail,
        transactions
      );
    }

    if (transactions.length) {
      await prisma.$transaction(transactions);
    }

    revalidateTag(Caching.createUserTag(UserCacheKey.PersonalDetails, userId));
    revalidateTag(Caching.createUserTag(UserCacheKey.Preferences, userId));
    revalidateTag(Caching.createUserTag(UserCacheKey.Spaces, userId));

    // Ideally we would execute these in a background job
    if (
      parsedInput.activeSteps.includes(OnboardingStep.Space) &&
      parsedInput.spaceStep
    ) {
      // Handle invite team step
      if (parsedInput.activeSteps.includes(OnboardingStep.InviteTeam)) {
        await handleInviteTeamStep(
          parsedInput.inviteTeamStep,
          spaceId,
          parsedInput.spaceStep.name,
          ctx.session.user.name,
          ctx.session.user.email
        );
      }
    }

    const memberships = await prisma.membership.findMany({
      where: { userId: ctx.session.user.id },
      select: { space: { select: { id: true, slug: true } } }
    });

    for (const membership of memberships) {
      try {
        await adjustSeats(membership.space.id);
      } catch (e) {
        console.error(e);
      }

      revalidateTag(
        Caching.createSpaceTag(SpaceCacheKey.Members, membership.space.id)
      );
      revalidateTag(
        Caching.createSpaceTag(SpaceCacheKey.Invitations, membership.space.id)
      );
    }

    let redirect: string = routes.portal.spaces.Index;

    // Newly created space
    if (
      parsedInput.activeSteps.includes(OnboardingStep.Space) &&
      parsedInput.spaceStep?.slug
    ) {
      redirect = replaceSpaceSlug(
        routes.portal.spaces.slug.Home,
        parsedInput.spaceStep.slug
      );
    }
    // Has only one space
    else if (memberships.length === 1) {
      redirect = replaceSpaceSlug(
        routes.portal.spaces.slug.Home,
        memberships[0].space.slug
      );
    }

    return { redirect };
  });

async function handleProfileStep(
  step: CompleteOnboardingSchema['profileStep'],
  userId: string,
  transactions: Transaction[]
) {
  if (!step) {
    return;
  }

  let imageUrl: Maybe<string> = undefined;
  if (step.action === FileUploadAction.Update && step.image) {
    const { buffer, mimeType } = decodeBase64Image(step.image);
    const data = await resizeImage(buffer, mimeType);
    const hash = createHash('sha256').update(data).digest('hex');

    transactions.push(
      prisma.userImage.deleteMany({ where: { userId } }),
      prisma.userImage.create({
        data: { userId, data, contentType: mimeType, hash }
      })
    );

    imageUrl = getUserImageUrl(userId, hash);
  }
  if (step.action === FileUploadAction.Delete) {
    transactions.push(prisma.userImage.deleteMany({ where: { userId } }));
    imageUrl = null;
  }

  // Update user profile
  transactions.push(
    prisma.user.update({
      where: { id: userId },
      data: {
        image: imageUrl,
        name: step.name,
        phone: step.phone,
        completedOnboarding: true
      }
    })
  );
}

async function handleSpaceStep(
  step: CompleteOnboardingSchema['spaceStep'],
  spaceId: string,
  userEmail: string,
  userId: string,
  transactions: Transaction[]
) {
  if (!step) {
    return;
  }

  let logoUrl: Maybe<string> = undefined;
  if (step.logo) {
    const { buffer, mimeType } = decodeBase64Image(step.logo);
    const data = await resizeImage(buffer, mimeType);
    const hash = createHash('sha256').update(data).digest('hex');
    transactions.push(
      prisma.spaceLogo.create({
        data: {
          spaceId,
          data,
          contentType: mimeType,
          hash
        },
        select: {
          id: true // SELECT NONE
        }
      })
    );

    logoUrl = getSpaceLogoUrl(spaceId, hash);
  }

  let billingCustomerId: string | undefined = undefined;
  try {
    billingCustomerId = await BillingProvider.createCustomer({
      spaceId: spaceId,
      name: step.name,
      email: userEmail
    });
  } catch (e) {
    console.error(e);
  }

  transactions.push(
    prisma.space.create({
      data: {
        id: spaceId,
        logo: logoUrl,
        name: step.name,
        slug: step.slug,
        billingCustomerId,
        billingEmail: billingCustomerId ? userEmail : undefined,
        memberships: {
          create: {
            userId,
            role: Role.ADMIN,
            isOwner: true
          }
        }
      }
    })
  );
}

async function handlePendingInvitationsStep(
  step: CompleteOnboardingSchema['pendingInvitationsStep'],
  userId: string,
  userEmail: string,
  transactions: Transaction[]
): Promise<void> {
  if (!step || !step.invitationIds) {
    return;
  }

  for (const invitationId of step.invitationIds) {
    const pendingInvitation = await prisma.invitation.findFirst({
      where: {
        id: invitationId,
        email: userEmail,
        status: InvitationStatus.PENDING
      },
      select: {
        spaceId: true,
        role: true
      }
    });
    if (!pendingInvitation) {
      continue;
    }

    transactions.push(
      prisma.membership.create({
        data: {
          userId,
          spaceId: pendingInvitation.spaceId,
          role: pendingInvitation.role
        }
      }),
      prisma.invitation.update({
        where: { id: invitationId },
        data: { status: InvitationStatus.ACCEPTED }
      })
    );
  }
}

async function handleInviteTeamStep(
  step: CompleteOnboardingSchema['inviteTeamStep'],
  spaceId: string,
  spaceName: string,
  userName: string,
  userEmail: string
): Promise<void> {
  if (!step || !step.invitations) {
    return;
  }

  for (const invitation of step.invitations) {
    if (!invitation.email) {
      continue;
    }

    const canInvite = await checkIfCanInvite(invitation.email, spaceId);
    if (!canInvite) {
      continue;
    }

    try {
      const newInvitation = await createInvitation(
        invitation.email,
        invitation.role,
        spaceId
      );
      await sendInvitationRequest({
        email: newInvitation.email,
        spaceName,
        invitedByEmail: userEmail,
        invitedByName: userName,
        token: newInvitation.token,
        invitationId: newInvitation.id,
        spaceId
      });
    } catch (e) {
      console.error(e);
    }
  }
}
