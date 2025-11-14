'use client';

import { useRouter } from 'next/navigation';
import NiceModal, { type NiceModalHocProps } from '@ebay/nice-modal-react';
import { type SubmitHandler } from 'react-hook-form';

import { routes } from '@workspace/routes';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle
} from '@workspace/ui/components/alert-dialog';
import { Button } from '@workspace/ui/components/button';
import { Checkbox } from '@workspace/ui/components/checkbox';
import { DialogFooter } from '@workspace/ui/components/dialog';
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle
} from '@workspace/ui/components/drawer';
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormProvider
} from '@workspace/ui/components/form';
import { Input } from '@workspace/ui/components/input';
import { toast } from '@workspace/ui/components/sonner';
import { useMediaQuery } from '@workspace/ui/hooks/use-media-query';
import { MediaQueries } from '@workspace/ui/lib/media-queries';
import { cn } from '@workspace/ui/lib/utils';

import { deleteSpace } from '~/actions/space/delete-space';
import { useActiveSpace } from '~/hooks/use-active-space';
import { useEnhancedModal } from '~/hooks/use-enhanced-modal';
import { useZodForm } from '~/hooks/use-zod-form';
import {
  deleteSpaceSchema,
  type DeleteSpaceSchema
} from '~/schemas/space/delete-space-schema';

export type DeleteSpaceModalProps = NiceModalHocProps;

export const DeleteSpaceModal = NiceModal.create<DeleteSpaceModalProps>(() => {
  const modal = useEnhancedModal();
  const router = useRouter();
  const activeSpace = useActiveSpace();
  const mdUp = useMediaQuery(MediaQueries.MdUp, { ssr: false });
  const methods = useZodForm({
    schema: deleteSpaceSchema,
    mode: 'all',
    defaultValues: {
      spaceName: '',
      statement: false
    }
  });
  const title = 'Delete space?';
  const description =
    'By deleting your space you and your team will lose access and all data will be lost. This is a permanent action and cannot be undone.';
  const canSubmit =
    !methods.formState.isSubmitting &&
    methods.formState.isValid &&
    !!methods.watch('statement') &&
    methods.watch('spaceName') === activeSpace.name;
  const onSubmit: SubmitHandler<DeleteSpaceSchema> = async () => {
    if (!canSubmit) {
      return;
    }
    const result = await deleteSpace();
    if (!result?.serverError && !result?.validationErrors) {
      modal.handleClose();
      toast.success('Space deleted');
      router.push(routes.portal.spaces.Index);
    } else {
      toast.error("Couldn't delete space");
    }
  };
  const renderForm = (
    <form
      className={cn('space-y-4 text-sm leading-relaxed', !mdUp && 'px-4')}
      onSubmit={methods.handleSubmit(onSubmit)}
    >
      <FormField
        control={methods.control}
        name="spaceName"
        render={({ field }) => (
          <FormItem>
            <p className="text-xs">
              Type the space name "<strong>{activeSpace.name}</strong>" to
              confirm.
            </p>
            <FormControl>
              <Input
                {...field}
                disabled={methods.formState.isSubmitting}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={methods.control}
        name="statement"
        render={({ field }) => (
          <FormItem className="mx-1 flex flex-row items-center gap-3 space-y-0">
            <FormControl>
              <Checkbox
                checked={field.value}
                onCheckedChange={(e) => field.onChange(!!e)}
                disabled={methods.formState.isSubmitting}
              />
            </FormControl>
            <FormLabel className="leading-2 cursor-pointer">
              I'll not be able to access the space and it's data anymore
            </FormLabel>
          </FormItem>
        )}
      />
    </form>
  );
  const renderButtons = (
    <>
      <Button
        type="button"
        variant="outline"
        onClick={modal.handleClose}
      >
        Cancel
      </Button>
      <Button
        type="button"
        variant="destructive"
        disabled={!canSubmit}
        loading={methods.formState.isSubmitting}
        onClick={methods.handleSubmit(onSubmit)}
      >
        Delete
      </Button>
    </>
  );
  return (
    <FormProvider {...methods}>
      {mdUp ? (
        <AlertDialog open={modal.visible}>
          <AlertDialogContent
            className="max-w-lg"
            onClose={modal.handleClose}
            onAnimationEndCapture={modal.handleAnimationEndCapture}
          >
            <AlertDialogHeader>
              <AlertDialogTitle>{title}</AlertDialogTitle>
              <AlertDialogDescription>{description}</AlertDialogDescription>
            </AlertDialogHeader>
            {renderForm}
            <DialogFooter>{renderButtons}</DialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      ) : (
        <Drawer
          open={modal.visible}
          onOpenChange={modal.handleOpenChange}
        >
          <DrawerContent>
            <DrawerHeader className="text-left">
              <DrawerTitle>{title}</DrawerTitle>
              <DrawerDescription>{description}</DrawerDescription>
            </DrawerHeader>
            {renderForm}
            <DrawerFooter className="flex-col-reverse pt-4">
              {renderButtons}
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
      )}
    </FormProvider>
  );
});
