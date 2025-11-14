'use client';

import Link from 'next/link';
import { ChevronRightIcon, InfoIcon } from 'lucide-react';

import { replaceSpaceSlug } from '@workspace/routes';
import { PageTitle } from '@workspace/ui/components/page';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger
} from '@workspace/ui/components/tooltip';

import { useActiveSpace } from '~/hooks/use-active-space';

export type SpacePageTitleProps = {
  index?: {
    route: Parameters<typeof replaceSpaceSlug>[0];
    title: string;
  };
  title: string;
  info?: string;
};

export function SpacePageTitle({
  index,
  title,
  info
}: SpacePageTitleProps): React.JSX.Element {
  const { slug } = useActiveSpace();
  return (
    <div className="flex flex-row items-center gap-2">
      {index && (
        <>
          <Link
            className="text-sm font-semibold hover:underline"
            href={replaceSpaceSlug(index.route, slug)}
          >
            {index.title}
          </Link>
          <ChevronRightIcon className="size-3.5 shrink-0 text-muted-foreground" />
        </>
      )}
      <PageTitle>{title}</PageTitle>
      {info && (
        <Tooltip delayDuration={0}>
          <TooltipTrigger asChild>
            <InfoIcon className="hidden size-3.5 shrink-0 text-muted-foreground sm:inline" />
          </TooltipTrigger>
          <TooltipContent>{info}</TooltipContent>
        </Tooltip>
      )}
    </div>
  );
}
