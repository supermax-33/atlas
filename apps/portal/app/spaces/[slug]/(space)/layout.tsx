import * as React from 'react';
import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

import { getAuthSpaceContext } from '@workspace/auth/context';
import { billingConfig } from '@workspace/billing/config';
import { createPurchasesHelper } from '@workspace/billing/helpers';
import { replaceSpaceSlug, routes } from '@workspace/routes';
import { SidebarInset } from '@workspace/ui/components/sidebar';

import { SidebarRenderer } from '~/components/spaces/slug/sidebar-renderer';
import { getProfile } from '~/data/account/get-profile';
import { getSpaces } from '~/data/space/get-spaces';
import { createTitle } from '~/lib/formatters';
import { Providers } from './providers';

export const metadata: Metadata = {
  title: createTitle('Space')
};

const freeProductExists = billingConfig.products.some(
  (product) => product.isFree
);

export default async function SpaceLayout(
  props: NextPageProps & React.PropsWithChildren
): Promise<React.JSX.Element> {
  const ctx = await getAuthSpaceContext();

  const { hasPurchasedProduct } = createPurchasesHelper(ctx.space);
  if (!freeProductExists && !hasPurchasedProduct()) {
    return redirect(
      replaceSpaceSlug(routes.portal.spaces.slug.ChoosePlan, ctx.space.slug)
    );
  }
  const [cookieStore, spaces, profile] = await Promise.all([
    cookies(),
    getSpaces(),
    getProfile()
  ]);
  return (
    <div className="flex flex-col size-full overflow-hidden">
      <Providers
        space={ctx.space}
        defaultOpen={
          (cookieStore.get('sidebar:state')?.value ?? 'true') === 'true'
        }
        defaultWidth={cookieStore.get('sidebar:width')?.value}
      >
        <SidebarRenderer
          spaces={spaces}
          profile={profile}
        />
        {/* Set max-width so full-width tables can overflow horizontally correctly */}
        <SidebarInset
          id="skip"
          className="size-full lg:[transition:max-width_0.2s_linear] lg:peer-data-[state=collapsed]:max-w-[calc(100svw-var(--sidebar-width-icon))] lg:peer-data-[state=expanded]:max-w-[calc(100svw-var(--sidebar-width))]"
        >
          {props.children}
        </SidebarInset>
      </Providers>
    </div>
  );
}
