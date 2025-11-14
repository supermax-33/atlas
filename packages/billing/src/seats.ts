import { prisma } from '@workspace/database/client';

import { BillingProvider } from './provider';
import { PriceModel } from './schema';

export async function countSeats(spaceId: string): Promise<number> {
  return await prisma.membership.count({
    where: { spaceId }
  });
}

export async function adjustSeats(spaceId: string): Promise<void> {
  const subscription = await prisma.subscription.findFirst({
    where: { spaceId },
    select: {
      id: true,
      items: {
        select: {
          id: true,
          model: true
        }
      }
    }
  });
  if (!subscription) {
    return;
  }

  const subscriptionItems = subscription.items.filter(
    (item) => item.model === PriceModel.PerSeat
  );
  if (!subscriptionItems.length) {
    return;
  }

  const quantity = await countSeats(spaceId);
  try {
    const promises = subscriptionItems.map((item) => {
      return BillingProvider.updateSubscriptionItemQuantity({
        subscriptionId: subscription.id,
        subscriptionItemId: item.id,
        quantity
      });
    });
    await Promise.all(promises);
  } catch (error) {
    console.error(
      `Failed to update subscription quantities for space ${spaceId}:`,
      error
    );
    throw new Error(
      'Failed to update subscription quantities. Please try again later.'
    );
  }
}
