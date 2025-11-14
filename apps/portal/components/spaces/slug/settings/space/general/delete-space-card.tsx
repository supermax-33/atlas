'use client';

import * as React from 'react';
import NiceModal from '@ebay/nice-modal-react';

import { Button } from '@workspace/ui/components/button';
import {
  Card,
  CardContent,
  CardFooter,
  type CardProps
} from '@workspace/ui/components/card';
import { Separator } from '@workspace/ui/components/separator';
import { cn } from '@workspace/ui/lib/utils';

import { DeleteSpaceModal } from '~/components/spaces/slug/settings/space/general/delete-space-modal';
import type { ProfileDto } from '~/types/dtos/profile-dto';

export type DeleteSpaceCardProps = CardProps & {
  profile: ProfileDto;
};

export function DeleteSpaceCard({
  profile,
  className,
  ...other
}: DeleteSpaceCardProps): React.JSX.Element {
  const handleShowDeleteSpaceModal = (): void => {
    NiceModal.show(DeleteSpaceModal);
  };
  return (
    <Card
      className={cn('border-destructive', className)}
      {...other}
    >
      <CardContent>
        <p className="text-sm font-normal text-muted-foreground">
          Deleting your space is irreversible. All the data will be permanently
          removed from our servers.
        </p>
      </CardContent>
      <Separator />
      <CardFooter className="flex w-full justify-end">
        <Button
          type="button"
          variant="destructive"
          size="default"
          disabled={!profile.isOwner}
          onClick={handleShowDeleteSpaceModal}
        >
          Delete space
        </Button>
      </CardFooter>
    </Card>
  );
}
