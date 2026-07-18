import { z } from 'zod';

export const FeedbackCategorySchema = z.enum(['bug', 'feature', 'inquiry', 'other']);
export type FeedbackCategory = z.infer<typeof FeedbackCategorySchema>;

export const FeedbackStatusSchema = z.enum([
  'INBOX',
  'TRIAGED',
  'IN_PROGRESS',
  'RESOLVED',
  'ARCHIVED',
]);
export type FeedbackStatus = z.infer<typeof FeedbackStatusSchema>;

export const FeedbackCreateInputSchema = z.object({
  category: FeedbackCategorySchema,
  comment: z
    .string()
    .min(10, { message: 'Comment must be at least 10 characters long' })
    .max(2000, { message: 'Comment must not exceed 2000 characters' }),
  rating: z
    .number()
    .min(1, { message: 'Rating must be at least 1' })
    .max(5, { message: 'Rating must be at most 5' }),
  title: z
    .string()
    .min(3, { message: 'Title must be at least 3 characters long' })
    .max(100, { message: 'Title must not exceed 100 characters' }),
  reporterName: z
    .string()
    .optional()
    .or(z.literal('')),
  reporterEmail: z
    .string()
    .email({ message: 'Invalid email address format' })
    .optional()
    .or(z.literal('')),
});

export type FeedbackCreateInput = z.infer<typeof FeedbackCreateInputSchema>;

export const FeedbackStatusUpdateInputSchema = z.object({
  status: FeedbackStatusSchema,
});
export type FeedbackStatusUpdateInput = z.infer<typeof FeedbackStatusUpdateInputSchema>;

export const AdminLoginInputSchema = z.object({
  username: z
    .string()
    .min(3, { message: 'Username must be at least 3 characters long' })
    .max(50),
  password: z
    .string()
    .min(6, { message: 'Password must be at least 6 characters long' })
    .max(100),
});
export type AdminLoginInput = z.infer<typeof AdminLoginInputSchema>;

export const NoteCreateInputSchema = z.object({
  content: z
    .string()
    .min(1, { message: 'Note content cannot be empty' })
    .max(1000, { message: 'Note must not exceed 1000 characters' }),
});
export type NoteCreateInput = z.infer<typeof NoteCreateInputSchema>;
