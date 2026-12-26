import { z } from 'zod';

export const titleSchema = z
  .string()
  .trim()
  .min(1, 'Enter a task.')
  .max(80, 'Use 80 characters or fewer.');
export const checklistSchema = z
  .array(z.object({ id: z.int().positive(), title: titleSchema, done: z.boolean() }))
  .refine((rows) => new Set(rows.map((row) => row.id)).size === rows.length);
export type Checklist = z.infer<typeof checklistSchema>;
