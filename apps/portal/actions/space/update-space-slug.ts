'use server';

import { revalidateTag } from 'next/cache';
import { redirect } from 'next/navigation';

import { prisma } from '@workspace/database/client';
import { replaceSpaceSlug, routes } from '@workspace/routes';

import { authSpaceActionClient } from '~/actions/safe-action';
import { Caching, UserCacheKey } from '~/data/caching';
import { updateSpaceSlugSchema } from '~/schemas/space/update-space-slug-schema';

export const updateSpaceSlug = authSpaceActionClient
  .metadata({ actionName: 'updateSpaceSlug' })
  .inputSchema(updateSpaceSlugSchema)
  .action(async ({ parsedInput, ctx }) => {
    if (parsedInput.slug !== ctx.space.slug) {
      await prisma.space.update({
        where: { id: ctx.space.id },
        data: { slug: parsedInput.slug },
        select: {
          id: true // SELECT NONE
        }
      });

      for (const membership of ctx.space.memberships) {
        revalidateTag(
          Caching.createUserTag(UserCacheKey.Spaces, membership.userId)
        );
      }

      redirect(
        `${replaceSpaceSlug(
          routes.portal.spaces.slug.settings.space.General,
          parsedInput.slug
        )}?slugUpdated=true`
      );
    }
  });
