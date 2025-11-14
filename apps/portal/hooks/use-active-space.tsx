'use client';

import * as React from 'react';

import { getAuthSpaceContext } from '@workspace/auth/context';

export type ActiveSpace = Awaited<
  ReturnType<typeof getAuthSpaceContext>
>['space'];

const SpaceContext = React.createContext<ActiveSpace | undefined>(undefined);

export function ActiveSpaceProvider({
  space: space,
  children
}: React.PropsWithChildren<{ space: ActiveSpace }>) {
  return (
    <SpaceContext.Provider value={space}>{children}</SpaceContext.Provider>
  );
}

export function useActiveSpace() {
  const context = React.useContext(SpaceContext);
  if (context === undefined) {
    throw new Error(
      'useActiveSpace must be used within an ActiveSpaceProvider'
    );
  }
  return context;
}
