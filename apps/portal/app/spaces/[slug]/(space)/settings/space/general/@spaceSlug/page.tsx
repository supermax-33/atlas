import * as React from 'react';

import { getAuthSpaceContext } from '@workspace/auth/context';

import { SpaceSlugCard } from '~/components/spaces/slug/settings/space/general/space-slug-card';

export default async function SpaceSlugPage(): Promise<React.JSX.Element> {
  const ctx = await getAuthSpaceContext();
  return <SpaceSlugCard slug={ctx.space.slug} />;
}
