import 'server-only';

import { getAuthSpaceContext } from '@workspace/auth/context';
import { prisma } from '@workspace/database/client';

import type { BillingAddressDto } from '~/types/dtos/billing-address-dto';

export async function getBillingAddress(): Promise<BillingAddressDto> {
  const ctx = await getAuthSpaceContext();
  const space = await prisma.space.findFirstOrThrow({
    where: { id: ctx.space.id },
    select: {
      billingLine1: true,
      billingLine2: true,
      billingCity: true,
      billingPostalCode: true,
      billingState: true,
      billingCountry: true
    }
  });

  const response: BillingAddressDto = {
    line1: space?.billingLine1 ?? undefined,
    line2: space?.billingLine2 ?? undefined,
    city: space?.billingCity ?? undefined,
    postalCode: space?.billingPostalCode ?? undefined,
    state: space?.billingState ?? undefined,
    country: space?.billingCountry ?? undefined
  };

  return response;
}
