import { NextRequest, NextResponse } from 'next/server';
import { createSearchParamsCache, parseAsString } from 'nuqs/server';
import { validate as uuidValidate } from 'uuid';

import { Prisma } from '@workspace/database';
import { prisma } from '@workspace/database/client';

const paramsCache = createSearchParamsCache({
  spaceId: parseAsString.withDefault('')
});

export async function GET(
  req: NextRequest,
  props: { params: Promise<NextParams> }
): Promise<Response> {
  const { spaceId } = await paramsCache.parse(props.params);
  if (!uuidValidate(spaceId)) {
    return new NextResponse(undefined, {
      status: 400,
      headers: {
        'Cache-Control': 'no-store'
      }
    });
  }

  const [spaceLogo] = await prisma.$transaction(
    [
      prisma.spaceLogo.findFirst({
        where: { spaceId },
        select: {
          data: true,
          contentType: true,
          hash: true
        }
      })
    ],
    {
      isolationLevel: Prisma.TransactionIsolationLevel.ReadUncommitted
    }
  );

  if (!spaceLogo || !spaceLogo.data) {
    return new NextResponse(undefined, {
      status: 404,
      headers: {
        'Cache-Control': 'no-store'
      }
    });
  }

  const { searchParams } = new URL(req.url);
  const version = searchParams.get('v');
  if (version && version !== spaceLogo.hash) {
    return new NextResponse(undefined, {
      status: 400,
      headers: {
        'Cache-Control': 'no-store'
      }
    });
  }

  return new NextResponse(spaceLogo.data, {
    status: 200,
    headers: {
      'Cache-Control': 'public, max-age=86400, immutable',
      'Content-Type': spaceLogo.contentType ?? 'image/png',
      'Content-Length': spaceLogo.data.length.toString()
    }
  });
}
