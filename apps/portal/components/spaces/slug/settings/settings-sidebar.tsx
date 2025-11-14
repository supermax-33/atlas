'use client';

import * as React from 'react';
import Link from 'next/link';
import { ChevronLeftIcon } from 'lucide-react';

import { replaceSpaceSlug, routes } from '@workspace/routes';
import { ScrollArea } from '@workspace/ui/components/scroll-area';
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail
} from '@workspace/ui/components/sidebar';

import { NavAccount } from '~/components/spaces/slug/settings/nav-account';
import { NavSpace } from '~/components/spaces/slug/settings/nav-space';
import { useActiveSpace } from '~/hooks/use-active-space';

export function SettingsSidebar(): React.JSX.Element {
  const activeSpace = useActiveSpace();
  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="flex h-14 flex-row items-center py-0">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              tooltip="Back"
            >
              <Link
                href={replaceSpaceSlug(
                  routes.portal.spaces.slug.Home,
                  activeSpace.slug
                )}
                className="h-10"
              >
                <ChevronLeftIcon className="size-4 shrink-0 text-muted-foreground" />
                <span className="text-sm font-semibold">Settings</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent className="overflow-hidden">
        <ScrollArea
          verticalScrollBar
          className="h-full"
        >
          <NavAccount />
          <NavSpace />
        </ScrollArea>
      </SidebarContent>
      <SidebarRail />
    </Sidebar>
  );
}
