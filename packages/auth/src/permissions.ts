import { NotFoundError } from '@workspace/common/errors';
import { Role } from '@workspace/database';
import { prisma } from '@workspace/database/client';

export async function isSpaceOwner(
  userId: string,
  spaceId: string
): Promise<boolean> {
  const membership = await prisma.membership.findFirst({
    where: { userId, spaceId },
    select: { isOwner: true }
  });
  if (!membership) {
    throw new NotFoundError('Membership not found');
  }

  return membership.isOwner;
}

export async function isSpaceAdmin(
  userId: string,
  spaceId: string
): Promise<boolean> {
  const membership = await prisma.membership.findFirst({
    where: { userId, spaceId },
    select: { role: true }
  });
  if (!membership) {
    throw new NotFoundError('Membership not found');
  }

  return membership.role === Role.ADMIN;
}

export async function isSpaceMember(
  userId: string,
  spaceId: string
): Promise<boolean> {
  const membership = await prisma.membership.findFirst({
    where: { userId, spaceId },
    select: { role: true }
  });
  if (!membership) {
    throw new NotFoundError('Membership not found');
  }

  return membership.role === Role.MEMBER;
}
