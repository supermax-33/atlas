import * as React from 'react';
import { redirect } from 'next/navigation';

import { getAuthSpaceContext } from '@workspace/auth/context';
import { createPurchasesHelper } from '@workspace/billing/helpers';
import { replaceSpaceSlug, routes } from '@workspace/routes';

import { PlanSelection } from '~/components/spaces/slug/settings/space/billing/plan-selection';

export default async function ChoosePlanPage(): Promise<React.JSX.Element> {
  const ctx = await getAuthSpaceContext();
  const { hasPurchasedProduct } = createPurchasesHelper(ctx.space);
  if (hasPurchasedProduct()) {
    return redirect(
      replaceSpaceSlug(
        routes.portal.spaces.slug.settings.space.Billing,
        ctx.space.slug
      )
    );
  }
  return (
    <PlanSelection
      title="Choose your plan"
      backLink={routes.portal.spaces.Index}
    />
  );
}
