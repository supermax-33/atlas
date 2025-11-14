import 'server-only';

import { getAuthSpaceContext } from '@workspace/auth/context';
import { prisma } from '@workspace/database/client';

export async function getBillingEmail(): Promise<string> {
  const ctx = await getAuthSpaceContext();
  const customer = await prisma.space.findFirstOrThrow({
    where: { id: ctx.space.id },
    select: { billingEmail: true }
  });

  return customer?.billingEmail ?? '';
}
