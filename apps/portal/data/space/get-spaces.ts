import 'server-only';

import { unstable_cache as cache } from 'next/cache';

import { getAuthContext } from '@workspace/auth/context';
import { prisma } from '@workspace/database/client';

import {
  Caching,
  defaultRevalidateTimeInSeconds,
  UserCacheKey
} from '~/data/caching';
import type { SpaceDto } from '~/types/dtos/space-dto';

export async function getSpaces(): Promise<SpaceDto[]> {
  const ctx = await getAuthContext();

  return cache(
    async () => {
      const spaces = await prisma.space.findMany({
        where: {
          memberships: {
            some: {
              userId: ctx.session.user.id
            }
          }
        },
        select: {
          id: true,
          logo: true,
          name: true,
          slug: true,
          _count: {
            select: {
              memberships: true
            }
          },
          memberships: {
            where: { userId: ctx.session.user.id },
            select: { createdAt: true }
          }
        }
      });

      const response: SpaceDto[] = spaces
        .sort(
          (a, b) =>
            a.memberships[0].createdAt.getTime() -
            b.memberships[0].createdAt.getTime()
        )
        .map((space) => ({
          id: space.id,
          logo: space.logo ? space.logo : undefined,
          name: space.name,
          slug: space.slug,
          memberCount: space._count.memberships
        }));

      return response;
    },
    Caching.createUserKeyParts(UserCacheKey.Spaces, ctx.session.user.id),
    {
      revalidate: defaultRevalidateTimeInSeconds,
      tags: [Caching.createUserTag(UserCacheKey.Spaces, ctx.session.user.id)]
    }
  )();
}
