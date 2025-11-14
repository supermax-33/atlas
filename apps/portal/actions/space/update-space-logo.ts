'use server';

import { createHash } from 'crypto';
import { revalidateTag } from 'next/cache';

import { decodeBase64Image, resizeImage } from '@workspace/common/image';
import type { Maybe } from '@workspace/common/maybe';
import { type Prisma } from '@workspace/database';
import { prisma } from '@workspace/database/client';
import { getSpaceLogoUrl } from '@workspace/routes';

import { authSpaceActionClient } from '~/actions/safe-action';
import { Caching, SpaceCacheKey, UserCacheKey } from '~/data/caching';
import { FileUploadAction } from '~/lib/file-upload';
import { updateSpaceLogoSchema } from '~/schemas/space/update-space-logo-schema';

type Transaction = Prisma.PrismaPromise<unknown>;

export const updateSpaceLogo = authSpaceActionClient
  .metadata({ actionName: 'updateSpaceLogo' })
  .inputSchema(updateSpaceLogoSchema)
  .action(async ({ parsedInput, ctx }) => {
    const transactions: Transaction[] = [];
    let logoUrl: Maybe<string> = undefined;

    if (parsedInput.action === FileUploadAction.Update && parsedInput.logo) {
      const { buffer, mimeType } = decodeBase64Image(parsedInput.logo);
      const data = await resizeImage(buffer, mimeType);
      const hash = createHash('sha256').update(data).digest('hex');

      transactions.push(
        prisma.spaceLogo.deleteMany({
          where: { spaceId: ctx.space.id }
        })
      );

      transactions.push(
        prisma.spaceLogo.create({
          data: {
            spaceId: ctx.space.id,
            data,
            contentType: mimeType,
            hash
          },
          select: {
            id: true // SELECT NONE
          }
        })
      );

      logoUrl = getSpaceLogoUrl(ctx.space.id, hash);
    }
    if (parsedInput.action === FileUploadAction.Delete) {
      transactions.push(
        prisma.spaceLogo.deleteMany({
          where: { spaceId: ctx.space.id }
        })
      );

      logoUrl = null;
    }

    transactions.push(
      prisma.space.update({
        where: { id: ctx.space.id },
        data: { logo: logoUrl },
        select: {
          id: true // SELECT NONE
        }
      })
    );

    await prisma.$transaction(transactions);

    revalidateTag(
      Caching.createSpaceTag(SpaceCacheKey.SpaceLogo, ctx.space.id)
    );

    for (const membership of ctx.space.memberships) {
      revalidateTag(
        Caching.createUserTag(UserCacheKey.Spaces, membership.userId)
      );
    }
  });
