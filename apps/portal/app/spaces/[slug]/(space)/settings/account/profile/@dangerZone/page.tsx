import * as React from 'react';

import { getAuthContext } from '@workspace/auth/context';
import { prisma } from '@workspace/database/client';

import { DeleteAccountCard } from '~/components/spaces/slug/settings/account/profile/delete-account-card';

export default async function DangerZonePage(): Promise<React.JSX.Element> {
  const ctx = await getAuthContext();
  const ownedspaceIds = ctx.session.user.memberships
    .filter((membership) => membership.isOwner)
    .map((membership) => membership.spaceId);
  const ownedSpaces =
    ownedspaceIds.length > 0
      ? await prisma.space.findMany({
          where: {
            id: {
              in: ownedspaceIds
            }
          },
          select: {
            name: true,
            slug: true
          }
        })
      : [];
  return <DeleteAccountCard ownedSpaces={ownedSpaces} />;
}
