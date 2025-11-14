import * as React from 'react';

import { SpaceDetailsCard } from '~/components/spaces/slug/settings/space/general/space-details-card';
import { getSpaceDetails } from '~/data/space/get-space-details';

export default async function SpaceDetailsPage(): Promise<React.JSX.Element> {
  const details = await getSpaceDetails();
  return <SpaceDetailsCard details={details} />;
}
