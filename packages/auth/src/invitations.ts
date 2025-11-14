import { APP_NAME } from '@workspace/common/app';
import { InvitationStatus, Role } from '@workspace/database';
import { prisma } from '@workspace/database/client';
import { sendInvitationEmail } from '@workspace/email/send-invitation-email';
import { routes } from '@workspace/routes';

export async function checkIfCanInvite(
  email: string,
  spaceId: string
): Promise<boolean> {
  const [countMemberships, countInvitations] = await prisma.$transaction([
    prisma.membership.count({
      where: {
        user: { email },
        spaceId
      }
    }),
    prisma.invitation.count({
      where: {
        email: email,
        spaceId: spaceId,
        status: InvitationStatus.PENDING
      }
    })
  ]);

  return countMemberships === 0 && countInvitations === 0;
}

export async function createInvitation(
  email: string,
  role: Role,
  spaceId: string
) {
  const result = await prisma.$transaction([
    // revoke old invitations
    prisma.invitation.updateMany({
      where: {
        spaceId,
        email,
        status: InvitationStatus.PENDING
      },
      data: {
        status: InvitationStatus.REVOKED
      }
    }),
    // create new invitation
    prisma.invitation.create({
      data: {
        email,
        role,
        spaceId
      },
      select: {
        id: true,
        role: true,
        email: true,
        token: true
      }
    })
  ]);

  return result[1];
}

type SendInvitationParams = {
  email: string;
  spaceName: string;
  invitedByEmail: string;
  invitedByName: string;
  token: string;
  invitationId: string;
  spaceId: string;
};

export async function sendInvitationRequest({
  email,
  spaceName,
  invitedByEmail,
  invitedByName,
  token,
  invitationId,
  spaceId
}: SendInvitationParams): Promise<void> {
  await sendInvitationEmail({
    recipient: email,
    appName: APP_NAME,
    spaceName,
    invitedByEmail,
    invitedByName,
    inviteLink: `${routes.portal.invitations.Request}/${token}`
  });
  await prisma.invitation.update({
    where: {
      id: invitationId,
      spaceId
    },
    data: { lastSentAt: new Date() },
    select: { id: true }
  });
}
