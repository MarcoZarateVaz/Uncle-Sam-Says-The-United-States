import { z } from 'zod';

/** Feature flags (S54): apagar un módulo oculta su UI sin borrar su arquitectura. */
export const FlagsSchema = z.object({
  energy: z.boolean(),
  social: z.boolean(),
  ai: z.boolean(),
  timedQuestions: z.boolean(),
  remoteReports: z.boolean(),
  characterAnimations: z.boolean(),
});
export type Flags = z.infer<typeof FlagsSchema>;

export const defaultFlags: Flags = FlagsSchema.parse({
  energy: false, // F2
  social: false, // F7: sin usuarios ni servidores simulados (S47)
  ai: false, // F7
  timedQuestions: false, // C11
  remoteReports: false, // F6
  characterAnimations: true,
});
