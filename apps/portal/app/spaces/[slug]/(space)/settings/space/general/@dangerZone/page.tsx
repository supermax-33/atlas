import * as React from 'react';

import { DeleteSpaceCard } from '~/components/spaces/slug/settings/space/general/delete-space-card';
import { getProfile } from '~/data/account/get-profile';

export default async function DangerZonePage(): Promise<React.JSX.Element> {
  const profile = await getProfile();
  return <DeleteSpaceCard profile={profile} />;
}
