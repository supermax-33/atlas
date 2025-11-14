'use client';

import * as React from 'react';

import { ScrollArea } from '@workspace/ui/components/scroll-area';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail
} from '@workspace/ui/components/sidebar';

import { NavMain } from '~/components/spaces/slug/nav-main';
import { NavSupport } from '~/components/spaces/slug/nav-support';
import { NavUser } from '~/components/spaces/slug/nav-user';
import { SpaceSwitcher } from '~/components/spaces/slug/space-switcher';
import type { ProfileDto } from '~/types/dtos/profile-dto';
import type { SpaceDto } from '~/types/dtos/space-dto';

export type AppSidebarProps = {
  spaces: SpaceDto[];
  profile: ProfileDto;
};

export function AppSidebar({
  spaces,
  profile
}: AppSidebarProps): React.JSX.Element {
  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="flex h-14 flex-row items-center py-0">
        <SpaceSwitcher spaces={spaces} />
      </SidebarHeader>
      <SidebarContent className="overflow-hidden">
        <ScrollArea
          verticalScrollBar
          /* Overriding the hardcoded { disply:table } to get full flex height */
          className="h-full [&>[data-radix-scroll-area-viewport]>div]:flex! [&>[data-radix-scroll-area-viewport]>div]:h-full [&>[data-radix-scroll-area-viewport]>div]:flex-col"
        >
          <NavMain />
          <NavSupport
            profile={profile}
            className="mt-auto pb-0"
          />
        </ScrollArea>
      </SidebarContent>
      <SidebarFooter className="h-14">
        <NavUser
          profile={profile}
          className="p-0"
        />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
