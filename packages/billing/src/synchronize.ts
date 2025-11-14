import { prisma } from '@workspace/database/client';

import { upsertCustomer } from './data/upsert-customer';
import { upsertOrder } from './data/upsert-order';
import { upsertSubscription } from './data/upsert-subscription';
import { BillingProvider } from './provider';

// This method should only be run rarely—ideally never unless:
//  - A webhook handler was down and event replay isn't possible
//  - A database upsert failed and event replay isn't possible
//  - A billing provider had issues

export async function experimental_synchronize(): Promise<void> {
  await syncFromProvider();
  await syncToProvider();
}

async function syncFromProvider(): Promise<void> {
  try {
    for await (const customer of BillingProvider.getCustomers()) {
      try {
        await upsertCustomer(customer);

        const subscriptions = await BillingProvider.getSubscriptions({
          customerId: customer.customerId
        });
        for (const subscription of subscriptions) {
          await upsertSubscription(subscription);
        }

        const orders = await BillingProvider.getOrders({
          customerId: customer.customerId
        });
        for (const order of orders) {
          await upsertOrder(order);
        }

        console.log(`Successfully synced customer ${customer.customerId}`);
      } catch (err) {
        console.error(`Failed to sync customer ${customer.customerId}:`, err);
      }
    }
  } catch (error) {
    console.error('Error during sync from provider:', error);
    throw error;
  }
}

async function syncToProvider(): Promise<void> {
  const spaces = await prisma.space.findMany({
    where: {
      billingCustomerId: null,
      billingEmail: {
        not: null
      }
    },
    select: {
      id: true,
      name: true,
      email: true
    }
  });

  for (const space of spaces) {
    if (space.email) {
      try {
        await BillingProvider.createCustomer({
          spaceId: space.id,
          name: space.name,
          email: space.email
        });
        console.log(`Created billing customer for space ${space.id}`);
      } catch (err) {
        console.error(`Failed to create customer for space ${space.id}:`, err);
      }
    }
  }
}
