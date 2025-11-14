import { prisma } from '@workspace/database/client';

import type { UpsertCustomer } from '../provider/types';

// We keep the billing customer in the space.
// Upsert means we just update the properties.

export async function upsertCustomer(customer: UpsertCustomer): Promise<void> {
  if (!customer.spaceId) {
    const space = await prisma.space.findFirst({
      where: { billingCustomerId: customer.customerId },
      select: {
        id: true
      }
    });
    if (!space) {
      throw new Error('Billing customer not found');
    }
    customer.spaceId = space.id;
  }

  await prisma.space.updateMany({
    where: { id: customer.spaceId },
    data: {
      billingCustomerId: customer.customerId,
      billingEmail: customer.email,
      billingLine1: customer.line1,
      billingLine2: customer.line2,
      billingCity: customer.city,
      billingPostalCode: customer.postalCode,
      billingCountry: customer.country,
      billingState: customer.state
    }
  });
}
