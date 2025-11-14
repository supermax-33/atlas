'use client';

import * as React from 'react';
import { usePathname } from 'next/navigation';

import {
  baseUrl,
  getPathname,
  replaceSpaceSlug,
  routes
} from '@workspace/routes';

import { AppSidebar } from '~/components/spaces/slug/app-sidebar';
import { SettingsSidebar } from '~/components/spaces/slug/settings/settings-sidebar';
import { useActiveSpace } from '~/hooks/use-active-space';
import type { ProfileDto } from '~/types/dtos/profile-dto';
import type { SpaceDto } from '~/types/dtos/space-dto';

export type SidebarRendererProps = {
  spaces: SpaceDto[];
  profile: ProfileDto;
};

export function SidebarRenderer(
  props: SidebarRendererProps
): React.JSX.Element {
  const pathname = usePathname();
  const activeSpace = useActiveSpace();
  const settingsRoute = replaceSpaceSlug(
    routes.portal.spaces.slug.settings.Index,
    activeSpace.slug
  );

  if (pathname.startsWith(getPathname(settingsRoute, baseUrl.Portal))) {
    return <SettingsSidebar />;
  }

  return <AppSidebar {...props} />;
}
