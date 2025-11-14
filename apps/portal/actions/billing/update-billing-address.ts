'use server';

import { revalidatePath } from 'next/cache';

import { BillingProvider } from '@workspace/billing/provider';
import { prisma } from '@workspace/database/client';
import { replaceSpaceSlug, routes } from '@workspace/routes';

import { authSpaceActionClient } from '~/actions/safe-action';
import { updateBillingAddressSchema } from '~/schemas/billing/update-billing-address-schema';
import { createBillingCustomer } from './_create-billing-customer';

export const updateBillingAddress = authSpaceActionClient
  .metadata({ actionName: 'updateBillingAddress' })
  .inputSchema(updateBillingAddressSchema)
  .action(async ({ parsedInput, ctx }) => {
    if (!ctx.space.billingCustomerId) {
      await createBillingCustomer(ctx);
    }

    await BillingProvider.updateCustomerAddress({
      customerId: ctx.space.billingCustomerId!,
      address: {
        line1: parsedInput.line1,
        line2: parsedInput.line2,
        country: parsedInput.country,
        postalCode: parsedInput.postalCode,
        city: parsedInput.city,
        state: parsedInput.state
      }
    });

    await prisma.space.update({
      where: { id: ctx.space.id },
      data: {
        billingLine1: parsedInput.line1,
        billingLine2: parsedInput.line2,
        billingCountry: parsedInput.country,
        billingPostalCode: parsedInput.postalCode,
        billingCity: parsedInput.city,
        billingState: parsedInput.state
      },
      select: {
        id: true // SELECT NONE
      }
    });

    revalidatePath(
      replaceSpaceSlug(
        routes.portal.spaces.slug.settings.space.Billing,
        ctx.space.slug
      )
    );
  });
