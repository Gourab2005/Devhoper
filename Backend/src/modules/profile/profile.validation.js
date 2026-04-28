import { z } from "zod";

export const updateProfileSchema = z.object({
  name: z.string().optional(),
  bio: z.string().optional(),
  linkedin: z.string().url().optional(),
  github: z.string().url().optional(),
  website: z.string().url().optional(),
});