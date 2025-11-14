import * as React from 'react';

import { SpaceLogoCard } from '~/components/spaces/slug/settings/space/general/space-logo-card';
import { getSpaceLogo } from '~/data/space/get-space-logo';

export default async function SpaceLogoPage(): Promise<React.JSX.Element> {
  const logo = await getSpaceLogo();
  return <SpaceLogoCard logo={logo} />;
}
