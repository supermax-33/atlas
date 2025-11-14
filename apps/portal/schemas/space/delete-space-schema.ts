import { z } from 'zod';

export const deleteSpaceSchema = z.object({
  spaceName: z.string(),
  statement: z.coerce.boolean()
});

export type DeleteSpaceSchema = z.infer<typeof deleteSpaceSchema>;
