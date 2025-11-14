import * as React from 'react';
import { type Metadata } from 'next';

import { routes } from '@workspace/routes';
import { AnnotatedLayout } from '@workspace/ui/components/annotated';
import {
  Page,
  PageBody,
  PageHeader,
  PagePrimaryBar
} from '@workspace/ui/components/page';
import { Separator } from '@workspace/ui/components/separator';

import { SpacePageTitle } from '~/components/spaces/slug/space-page-title';
import { createTitle } from '~/lib/formatters';

export const metadata: Metadata = {
  title: createTitle('General')
};

export type SpaceGeneralLayoutProps = {
  spaceLogo: React.ReactNode;
  spaceSlug: React.ReactNode;
  spaceDetails: React.ReactNode;
  businessHours: React.ReactNode;
  socialMedia: React.ReactNode;
  dangerZone: React.ReactNode;
};

export default function SpaceGeneralLayout({
  spaceLogo,
  spaceSlug,
  spaceDetails,
  businessHours,
  socialMedia,
  dangerZone
}: SpaceGeneralLayoutProps): React.JSX.Element {
  return (
    <Page>
      <PageHeader>
        <PagePrimaryBar>
          <SpacePageTitle
            index={{
              route: routes.portal.spaces.slug.settings.space.Index,
              title: 'Space'
            }}
            title="General"
          />
        </PagePrimaryBar>
      </PageHeader>
      <PageBody>
        <AnnotatedLayout>
          {spaceLogo}
          <Separator />
          {spaceSlug}
          <Separator />
          {spaceDetails}
          <Separator />
          {businessHours}
          <Separator />
          {socialMedia}
          <Separator />
          {dangerZone}
        </AnnotatedLayout>
      </PageBody>
    </Page>
  );
}
