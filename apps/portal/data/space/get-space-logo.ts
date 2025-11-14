import 'server-only';

import { unstable_cache as cache } from 'next/cache';

import { getAuthSpaceContext } from '@workspace/auth/context';
import { NotFoundError } from '@workspace/common/errors';
import { prisma } from '@workspace/database/client';

import {
  Caching,
  defaultRevalidateTimeInSeconds,
  SpaceCacheKey
} from '~/data/caching';

export async function getSpaceLogo(): Promise<string | undefined> {
  const ctx = await getAuthSpaceContext();

  return cache(
    async () => {
      const space = await prisma.space.findFirst({
        where: { id: ctx.space.id },
        select: {
          logo: true
        }
      });
      if (!space) {
        throw new NotFoundError('Space not found');
      }

      return space.logo ? space.logo : undefined;
    },
    Caching.createSpaceKeyParts(SpaceCacheKey.SpaceLogo, ctx.space.id),
    {
      revalidate: defaultRevalidateTimeInSeconds,
      tags: [Caching.createSpaceTag(SpaceCacheKey.SpaceLogo, ctx.space.id)]
    }
  )();
}
