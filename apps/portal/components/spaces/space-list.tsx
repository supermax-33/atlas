'use client';

import * as React from 'react';
import Link from 'next/link';
import { ChevronRightIcon, PlusIcon, StoreIcon, UserIcon } from 'lucide-react';

import {
  baseUrl,
  getPathname,
  replaceSpaceSlug,
  routes
} from '@workspace/routes';
import {
  Avatar,
  AvatarFallback,
  AvatarImage
} from '@workspace/ui/components/avatar';
import { buttonVariants } from '@workspace/ui/components/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@workspace/ui/components/card';
import { EmptyState } from '@workspace/ui/components/empty-state';
import { InputSearch } from '@workspace/ui/components/input-search';
import { ScrollArea } from '@workspace/ui/components/scroll-area';

import type { SpaceDto } from '~/types/dtos/space-dto';

export type SpaceListProps = {
  spaces: SpaceDto[];
};

export function SpaceList({ spaces }: SpaceListProps): React.JSX.Element {
  const [searchQuery, setSearchQuery] = React.useState<string>('');
  const filteredSpaces = spaces.filter(
    (o) =>
      !searchQuery ||
      o.name.toLowerCase().indexOf(searchQuery.toLowerCase()) !== -1 ||
      o.slug.toLowerCase().indexOf(searchQuery.toLowerCase()) !== -1
  );
  const handleSearchQueryChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ): void => {
    setSearchQuery(e.target?.value || '');
  };
  return (
    <Card className="border-none shadow-none">
      <CardHeader className="text-center">
        <CardTitle className="text-xl font-semibold leading-none tracking-tight">
          Spaces
        </CardTitle>
        <CardDescription className="hidden sm:block">
          Jump into an existing space or add a new one.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center space-x-4">
          <InputSearch
            placeholder="Search..."
            value={searchQuery}
            onChange={handleSearchQueryChange}
          />
          <Link
            href={routes.portal.onboarding.Space}
            className={buttonVariants({
              variant: 'default',
              className: 'whitespace-nowrap'
            })}
          >
            <PlusIcon className="size-4 shrink-0" />
            <span className="hidden sm:inline">Add space</span>
            <span className="inline sm:hidden">Add</span>
          </Link>
        </div>
        {filteredSpaces.length === 0 ? (
          <EmptyState
            icon={
              <div className="flex size-12 items-center justify-center rounded-md border">
                <StoreIcon className="size-6 shrink-0 text-muted-foreground" />
              </div>
            }
            title="No space found"
            description={
              searchQuery
                ? 'Adjust your search query to show more.'
                : 'Add your first space to get started.'
            }
          />
        ) : (
          <ScrollArea className="*:data-radix-scroll-area-viewport:max-h-[calc(100svh-18rem)]">
            <div className="flex flex-col items-stretch justify-start gap-3">
              {filteredSpaces.map((space) => (
                <Link
                  key={space.id}
                  href={replaceSpaceSlug(
                    routes.portal.spaces.slug.Home,
                    space.slug
                  )}
                  className="group relative flex flex-col rounded-lg border transition-all hover:bg-secondary/20 hover:shadow active:bg-secondary/50 active:shadow-lg dark:shadow-primary/20"
                >
                  <div className="flex h-full flex-row items-center justify-between p-4">
                    <div className="flex flex-row items-center gap-2 transition-colors group-hover:text-secondary-foreground">
                      <Avatar className="aspect-square size-6 rounded-md">
                        <AvatarImage
                          className="rounded-md"
                          src={space.logo}
                        />
                        <AvatarFallback className="flex size-6 items-center justify-center rounded-md border border-neutral-200 bg-neutral-100 text-sm font-medium text-neutral-500 dark:border-neutral-700 dark:bg-neutral-900">
                          {space.name.charAt(0).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="text-sm font-medium">{space.name}</div>
                        <div className="text-xs text-muted-foreground">
                          {getPathname(
                            routes.portal.spaces.Index,
                            baseUrl.Portal
                          )}
                          /{space.slug}
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-row items-center gap-2">
                      <div className="flex w-8 flex-row items-center gap-1 text-xs text-muted-foreground transition-colors group-hover:text-secondary-foreground">
                        <UserIcon className="size-3 shrink-0" />
                        {space.memberCount}
                      </div>
                      <ChevronRightIcon className="size-4 text-muted-foreground transition-colors group-hover:text-secondary-foreground" />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  );
}
