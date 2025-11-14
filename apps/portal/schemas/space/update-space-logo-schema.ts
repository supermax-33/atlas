import { z } from 'zod';

import { FileUploadAction } from '~/lib/file-upload';

export const updateSpaceLogoSchema = z.object({
  action: z.nativeEnum(FileUploadAction),
  logo: z
    .string({
      invalid_type_error: 'Logo must be a string.'
    })
    .optional()
    .or(z.literal(''))
});

export type UpdateSpaceLogoSchema = z.infer<typeof updateSpaceLogoSchema>;
