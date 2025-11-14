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
  title: createTitle('Members')
};

export type MembersLayoutProps = {
  team: React.ReactNode;
  invitations: React.ReactNode;
};

export default function MembersLayout({
  team,
  invitations
}: MembersLayoutProps): React.JSX.Element {
  return (
    <Page>
      <PageHeader>
        <PagePrimaryBar>
          <SpacePageTitle
            index={{
              route: routes.portal.spaces.slug.settings.space.Index,
              title: 'Space'
            }}
            title="Members"
          />
        </PagePrimaryBar>
      </PageHeader>
      <PageBody>
        <AnnotatedLayout>
          {team}
          <Separator />
          {invitations}
        </AnnotatedLayout>
      </PageBody>
    </Page>
  );
}
