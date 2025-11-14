'use server';

import { revalidatePath } from 'next/cache';

import { signIn } from '@workspace/auth';
import { replaceSpaceSlug, routes } from '@workspace/routes';

import { authSpaceActionClient } from '~/actions/safe-action';
import { connectAccountSchema } from '~/schemas/account/connect-account-schema';

export const connectAccount = authSpaceActionClient
  .metadata({ actionName: 'connectAccount' })
  .inputSchema(connectAccountSchema)
  .action(async ({ parsedInput, ctx }) => {
    await signIn(
      parsedInput.provider,
      {},
      {
        prompt: 'login'
      }
    );

    revalidatePath(
      replaceSpaceSlug(
        routes.portal.spaces.slug.settings.account.Security,
        ctx.space.slug
      )
    );
  });
