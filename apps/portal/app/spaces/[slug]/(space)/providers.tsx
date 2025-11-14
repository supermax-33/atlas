'use client';

import * as React from 'react';
import NiceModal from '@ebay/nice-modal-react';

import { SidebarProvider } from '@workspace/ui/components/sidebar';

import {
  ActiveSpaceProvider,
  type ActiveSpace
} from '~/hooks/use-active-space';

export type ProvidersProps = React.PropsWithChildren<{
  space: ActiveSpace;
  defaultOpen?: boolean;
  defaultWidth?: string;
}>;

export function Providers({
  space,
  defaultOpen,
  defaultWidth,
  children
}: ProvidersProps): React.JSX.Element {
  return (
    <ActiveSpaceProvider space={space}>
      {/* Provide a second modal provider so we can use 'useActiveSpace' in modals */}
      <NiceModal.Provider>
        <SidebarProvider
          defaultOpen={defaultOpen}
          defaultWidth={defaultWidth}
        >
          {children}
        </SidebarProvider>
      </NiceModal.Provider>
    </ActiveSpaceProvider>
  );
}
