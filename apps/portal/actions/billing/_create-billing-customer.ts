import { getAuthSpaceContext } from '@workspace/auth/context';
import { BillingProvider } from '@workspace/billing/provider';
import { prisma } from '@workspace/database/client';

export async function createBillingCustomer(
  ctx: Awaited<ReturnType<typeof getAuthSpaceContext>>
) {
  const billingCustomerId = await BillingProvider.createCustomer({
    spaceId: ctx.space.id,
    name: ctx.space.name,
    email: ctx.session.user.email
  });

  await prisma.space.update({
    where: { id: ctx.space.id },
    data: { billingCustomerId }
  });

  ctx.space.billingCustomerId = billingCustomerId;
}
