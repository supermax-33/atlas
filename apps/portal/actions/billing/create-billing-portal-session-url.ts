'use server';

import { BillingProvider } from '@workspace/billing/provider';
import { replaceSpaceSlug, routes } from '@workspace/routes';

import { authSpaceActionClient } from '~/actions/safe-action';
import { createBillingCustomer } from './_create-billing-customer';

export const createBillingPortalSessionUrl = authSpaceActionClient
  .metadata({ actionName: 'createBillingPortalSessionUrl' })
  .action(async ({ ctx }) => {
    if (!ctx.space.billingCustomerId) {
      await createBillingCustomer(ctx);
    }

    const session = await BillingProvider.createBillingPortalSession({
      returnUrl: `${replaceSpaceSlug(routes.portal.spaces.slug.settings.space.Billing, ctx.space.slug)}`,
      customerId: ctx.space.billingCustomerId!
    });

    return { url: session.url };
  });
