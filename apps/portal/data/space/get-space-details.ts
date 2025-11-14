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
import type { SpaceDetailsDto } from '~/types/dtos/space-details-dto';

export async function getSpaceDetails(): Promise<SpaceDetailsDto> {
  const ctx = await getAuthSpaceContext();

  return cache(
    async () => {
      const space = await prisma.space.findFirst({
        where: { id: ctx.space.id },
        select: {
          name: true
        }
      });
      if (!space) {
        throw new NotFoundError('Space not found');
      }

      const response: SpaceDetailsDto = {
        name: space.name
      };

      return response;
    },
    Caching.createSpaceKeyParts(SpaceCacheKey.SpaceDetails, ctx.space.id),
    {
      revalidate: defaultRevalidateTimeInSeconds,
      tags: [Caching.createSpaceTag(SpaceCacheKey.SpaceDetails, ctx.space.id)]
    }
  )();
}
