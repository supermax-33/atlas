import { prisma } from '@workspace/database/client';

import type { UpsertOrder } from '../provider/types';

export async function upsertOrder(order: UpsertOrder): Promise<void> {
  if (!order.spaceId) {
    const space = await prisma.space.findFirst({
      where: { billingCustomerId: order.customerId },
      select: { id: true }
    });
    if (!space) {
      throw new Error(
        `Billing customer not found for customerId: ${order.customerId}`
      );
    }
    order.spaceId = space.id;
  }

  // Extract common items configuration to reduce duplication
  const itemsConfig = {
    connectOrCreate: order.items.map((item) => ({
      where: { id: item.orderItemId },
      create: {
        id: item.orderItemId,
        quantity: item.quantity,
        productId: item.productId,
        variantId: item.variantId,
        priceAmount: item.priceAmount,
        type: item.type,
        model: item.model
      }
    }))
  };

  await prisma.order.upsert({
    where: { id: order.orderId },
    create: {
      id: order.orderId,
      spaceId: order.spaceId,
      status: order.status,
      provider: order.provider,
      currency: order.currency,
      totalAmount: order.totalAmount,
      items: itemsConfig
    },
    update: {
      status: order.status,
      provider: order.provider,
      currency: order.currency,
      totalAmount: order.totalAmount,
      items: itemsConfig
    },
    select: {
      id: true // SELECT NONE
    }
  });
}
