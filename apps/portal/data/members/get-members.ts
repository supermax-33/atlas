import 'server-only';

import { unstable_cache as cache } from 'next/cache';

import { getAuthSpaceContext } from '@workspace/auth/context';
import { prisma } from '@workspace/database/client';

import {
  Caching,
  defaultRevalidateTimeInSeconds,
  SpaceCacheKey
} from '~/data/caching';
import type { MemberDto } from '~/types/dtos/member-dto';
import { SortDirection } from '~/types/sort-direction';

export async function getMembers(): Promise<MemberDto[]> {
  const ctx = await getAuthSpaceContext();

  return cache(
    async () => {
      const members = await prisma.membership.findMany({
        where: { spaceId: ctx.space.id },
        select: {
          role: true,
          isOwner: true,
          user: {
            select: {
              id: true,
              image: true,
              name: true,
              email: true,
              lastLogin: true,
              createdAt: true
            }
          }
        },
        orderBy: {
          createdAt: SortDirection.Asc
        }
      });

      const response: MemberDto[] = members.map((member) => ({
        id: member.user.id,
        image: member.user.image ?? undefined,
        name: member.user.name,
        email: member.user.email!,
        role: member.role,
        isOwner: member.isOwner,
        dateAdded: member.user.createdAt,
        lastLogin: member.user.lastLogin ?? undefined
      }));

      return response;
    },
    Caching.createSpaceKeyParts(SpaceCacheKey.Members, ctx.space.id),
    {
      revalidate: defaultRevalidateTimeInSeconds,
      tags: [Caching.createSpaceTag(SpaceCacheKey.Members, ctx.space.id)]
    }
  )();
}
