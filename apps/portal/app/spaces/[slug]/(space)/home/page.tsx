import * as React from 'react';
import { AnnotatedLayout } from '@workspace/ui/components/annotated';
import {
  Page,
  PageBody,
  PageHeader,
  PagePrimaryBar
} from '@workspace/ui/components/page';
import { SpacePageTitle } from '~/components/spaces/slug/space-page-title';

export default function HomePage(): React.JSX.Element {
  return (
    <Page>
      <PageHeader>
        <PagePrimaryBar>
          <SpacePageTitle
            title="Home"
          />
        </PagePrimaryBar>
      </PageHeader>
      <PageBody>
        <AnnotatedLayout>
        </AnnotatedLayout>
      </PageBody>
    </Page>
  )
}
