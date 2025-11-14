import * as React from 'react';

import { AnnotatedSection } from '@workspace/ui/components/annotated';

export default function SpaceLogoLayout({
  children
}: React.PropsWithChildren): React.JSX.Element {
  return (
    <AnnotatedSection
      title="Logo"
      description="Update your space's logo to make it easier to identify."
    >
      {children}
    </AnnotatedSection>
  );
}
