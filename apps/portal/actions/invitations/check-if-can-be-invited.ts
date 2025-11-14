'use server';

import { checkIfCanInvite } from '@workspace/auth/invitations';

import { authSpaceActionClient } from '~/actions/safe-action';
import { checkIfCanBeInvitedSchema } from '~/schemas/invitations/check-if-can-be-invited-schema';

export const checkIfCanBeInvited = authSpaceActionClient
  .metadata({ actionName: 'checkIfCanBeInvited' })
  .inputSchema(checkIfCanBeInvitedSchema)
  .action(async ({ parsedInput, ctx }) => {
    const normalizedEmail = parsedInput.email.toLowerCase();
    const canInvite = await checkIfCanInvite(normalizedEmail, ctx.space.id);

    return { canInvite };
  });
