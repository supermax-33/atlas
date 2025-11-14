'use server';

import { revalidatePath } from 'next/cache';

import { BillingProvider } from '@workspace/billing/provider';
import { prisma } from '@workspace/database/client';
import { replaceSpaceSlug, routes } from '@workspace/routes';

import { authSpaceActionClient } from '~/actions/safe-action';
import { updateBillingEmailSchema } from '~/schemas/billing/update-billing-email-schema';
import { createBillingCustomer } from './_create-billing-customer';

export const updateBillingEmail = authSpaceActionClient
  .metadata({ actionName: 'updateBillingEmail' })
  .inputSchema(updateBillingEmailSchema)
  .action(async ({ parsedInput, ctx }) => {
    if (!ctx.space.billingCustomerId) {
      await createBillingCustomer(ctx);
    }

    await BillingProvider.updateCustomerEmail({
      customerId: ctx.space.billingCustomerId!,
      email: parsedInput.email!
    });

    await prisma.space.update({
      where: { id: ctx.space.id },
      data: { billingEmail: parsedInput.email },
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
