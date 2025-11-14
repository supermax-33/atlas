'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  CheckIcon,
  ChevronsUpDownIcon,
  MoreHorizontalIcon,
  PlusIcon,
  SearchIcon,
  SettingsIcon,
  UserIcon
} from 'lucide-react';

import { replaceSpaceSlug, routes } from '@workspace/routes';
import {
  Avatar,
  AvatarFallback,
  AvatarImage
} from '@workspace/ui/components/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@workspace/ui/components/dropdown-menu';
import { EmptyText } from '@workspace/ui/components/empty-text';
import { Input } from '@workspace/ui/components/input';
import { ScrollArea } from '@workspace/ui/components/scroll-area';
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar
} from '@workspace/ui/components/sidebar';

import { useActiveSpace } from '~/hooks/use-active-space';
import type { SpaceDto } from '~/types/dtos/space-dto';

export type SpaceSwitcherProps = {
  spaces: SpaceDto[];
};

export function SpaceSwitcher({
  spaces
}: SpaceSwitcherProps): React.JSX.Element {
  const sidebar = useSidebar();
  const activeSpace = useActiveSpace();
  const [searchTerm, setSearchTerm] = React.useState('');

  const filteredSpaces = spaces.filter((space) =>
    space.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Sidebar on mobile is sometimes not properly reset
  const handleCloseSidebar = (): void => {
    sidebar.setOpenMobile(false);
    if (typeof window !== 'undefined') {
      document.body.style.removeProperty('pointer-events');
    }
  };

  const handleOpenChange = (open: boolean): void => {
    if (open) {
      setSearchTerm('');
    }
  };

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu onOpenChange={handleOpenChange}>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton className="w-full px-1.5 data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground group-data-[collapsible=icon]:p-1.5!">
              <Avatar className="aspect-square size-6 rounded-md">
                <AvatarImage
                  className="rounded-md"
                  src={activeSpace.logo}
                />
                <AvatarFallback className="flex size-6 items-center justify-center rounded-md border border-neutral-200 bg-neutral-100 font-medium text-neutral-500 dark:border-neutral-700 dark:bg-neutral-900">
                  {activeSpace.name.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-1 flex-row items-center gap-1 overflow-hidden">
                <span className="truncate text-sm font-semibold leading-tight">
                  {activeSpace.name}
                </span>
                <ChevronsUpDownIcon className="ml-auto size-4 shrink-0 text-muted-foreground" />
              </div>
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-56 min-w-56 rounded-lg"
            align="center"
            side="bottom"
            sideOffset={4}
          >
            <div className="relative">
              <SearchIcon className="absolute left-2 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full border-none! pl-8 shadow-none outline-none!"
              />
            </div>
            <DropdownMenuSeparator />
            {filteredSpaces.length === 0 ? (
              <EmptyText className="p-2">No space found</EmptyText>
            ) : (
              <ScrollArea className="-mr-1 pr-1 *:data-radix-scroll-area-viewport:max-h-[200px]">
                {filteredSpaces.map((space) => (
                  <DropdownMenuItem
                    key={space.id}
                    asChild
                    className="cursor-pointer gap-2 p-2"
                  >
                    <Link
                      href={replaceSpaceSlug(
                        routes.portal.spaces.slug.Home,
                        space.slug
                      )}
                      onClick={handleCloseSidebar}
                    >
                      <Avatar className="aspect-square size-4 rounded-xs">
                        <AvatarImage
                          className="rounded-xs"
                          src={space.logo}
                        />
                        <AvatarFallback className="flex size-4 items-center justify-center rounded-xs border border-neutral-200 bg-neutral-100 text-xs font-medium text-neutral-500 dark:border-neutral-700 dark:bg-neutral-900">
                          {space.name.charAt(0).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      {space.name}
                      {activeSpace.id === space.id && (
                        <div className="ml-auto flex size-4 items-center justify-center rounded-full bg-blue-500 text-primary-foreground">
                          <CheckIcon className="text-current size-3 shrink-0" />
                        </div>
                      )}
                    </Link>
                  </DropdownMenuItem>
                ))}
              </ScrollArea>
            )}

            <DropdownMenuItem
              asChild
              className="cursor-pointer gap-2 p-2"
            >
              <Link
                href={routes.portal.spaces.Index}
                className="text-muted-foreground"
                onClick={handleCloseSidebar}
              >
                <MoreHorizontalIcon className="size-4 shrink-0" />
                All spaces
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              asChild
              className="cursor-pointer gap-2 p-2"
            >
              <Link
                href={replaceSpaceSlug(
                  routes.portal.spaces.slug.settings.account.Index,
                  activeSpace.slug
                )}
                onClick={handleCloseSidebar}
              >
                <UserIcon className="size-4 shrink-0 text-muted-foreground" />
                Account settings
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem
              asChild
              className="cursor-pointer gap-2 p-2"
            >
              <Link
                href={replaceSpaceSlug(
                  routes.portal.spaces.slug.settings.space.Index,
                  activeSpace.slug
                )}
                onClick={handleCloseSidebar}
              >
                <SettingsIcon className="size-4 shrink-0 text-muted-foreground" />
                Space settings
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              asChild
              className="cursor-pointer gap-2 p-2"
            >
              <Link
                href={routes.portal.onboarding.Space}
                onClick={handleCloseSidebar}
              >
                <PlusIcon className="size-4 shrink-0 text-muted-foreground" />
                Add space
              </Link>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
