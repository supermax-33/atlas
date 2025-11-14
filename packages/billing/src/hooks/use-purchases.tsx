import { createPurchasesHelper } from '../helpers';

export function usePurchases(
  space: Parameters<typeof createPurchasesHelper>[0]
) {
  return createPurchasesHelper(space);
}
