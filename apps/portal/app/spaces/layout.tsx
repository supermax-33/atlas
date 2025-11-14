import * as React from 'react';
import { type Metadata } from 'next';
import { redirect } from 'next/navigation';

import { getAuthContext } from '@workspace/auth/context';
import { routes } from '@workspace/routes';

import { createTitle } from '~/lib/formatters';

export const metadata: Metadata = {
  title: createTitle('Spaces')
};

export default async function SpacesLayout(
  props: React.PropsWithChildren
): Promise<React.JSX.Element> {
  const ctx = await getAuthContext();
  if (!ctx.session.user.completedOnboarding) {
    return redirect(routes.portal.onboarding.Index);
  }

  return <>{props.children}</>;
}
