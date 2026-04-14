import { z } from "zod";

export const adminProfilePatchSchema = z.object({
  displayName: z.string().max(256).optional().nullable(),
  email: z.string().email().max(256).optional().nullable(),
  avatarUrl: z.string().url().max(2048).optional().nullable(),
});
