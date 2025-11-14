'use client';

import * as React from 'react';
import { type SubmitHandler } from 'react-hook-form';

import { Button } from '@workspace/ui/components/button';
import {
  Card,
  CardContent,
  CardFooter,
  type CardProps
} from '@workspace/ui/components/card';
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormProvider
} from '@workspace/ui/components/form';
import { Input } from '@workspace/ui/components/input';
import { Separator } from '@workspace/ui/components/separator';
import { toast } from '@workspace/ui/components/sonner';

import { updateSpaceDetails } from '~/actions/space/update-space-details';
import { useZodForm } from '~/hooks/use-zod-form';
import {
  updateSpaceDetailsSchema,
  type UpdateSpaceDetailsSchema
} from '~/schemas/space/update-space-details-schema';
import type { SpaceDetailsDto } from '~/types/dtos/space-details-dto';

export type SpaceDetailsCardProps = CardProps & {
  details: SpaceDetailsDto;
};

export function SpaceDetailsCard({
  details,
  ...props
}: SpaceDetailsCardProps): React.JSX.Element {
  const methods = useZodForm({
    schema: updateSpaceDetailsSchema,
    mode: 'onSubmit',
    defaultValues: {
      name: details.name ?? ''
    }
  });
  const canSubmit = !methods.formState.isSubmitting;
  const onSubmit: SubmitHandler<UpdateSpaceDetailsSchema> = async (values) => {
    if (!canSubmit) {
      return;
    }
    const result = await updateSpaceDetails(values);
    if (!result?.serverError && !result?.validationErrors) {
      toast.success('Details updated');
    } else {
      toast.error("Couldn't update details");
    }
  };
  return (
    <FormProvider {...methods}>
      <Card {...props}>
        <CardContent>
          <form
            className="space-y-4"
            onSubmit={methods.handleSubmit(onSubmit)}
          >
            <FormField
              control={methods.control}
              name="name"
              render={({ field }) => (
                <FormItem className="flex w-full flex-col">
                  <FormLabel required>Name</FormLabel>
                  <FormControl>
                    <Input
                      type="text"
                      maxLength={255}
                      required
                      autoComplete="space"
                      disabled={methods.formState.isSubmitting}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </form>
        </CardContent>
        <Separator />
        <CardFooter className="flex w-full justify-end">
          <Button
            type="button"
            variant="default"
            size="default"
            disabled={!canSubmit}
            loading={methods.formState.isSubmitting}
            onClick={methods.handleSubmit(onSubmit)}
          >
            Save
          </Button>
        </CardFooter>
      </Card>
    </FormProvider>
  );
}
