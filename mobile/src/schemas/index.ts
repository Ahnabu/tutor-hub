import { z } from 'zod';

export const loginSchema = z.object({
  identifier: z
    .string()
    .trim()
    .min(3, 'Enter your email or phone number'),
  password: z
    .string()
    .min(6, 'Password must be at least 6 characters'),
});

export type LoginFormValues = z.infer<typeof loginSchema>;

export const sessionEntryFormSchema = z.object({
  studentId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid student ID'),
  attendance: z.enum(['PRESENT', 'ABSENT', 'LATE']).default('PRESENT'),
  subject: z.string().trim().min(1, 'Subject is required').max(100),
  topicsTaught: z.string().max(2000).optional(),
  unfinishedTopics: z.string().max(2000).optional(),
  homeworkAssigned: z.string().max(2000).optional(),
  previousHomeworkStatus: z.enum(['DONE', 'PARTIAL', 'NOT_DONE', 'NONE']).optional(),
  nextClassPlan: z.string().max(2000).optional(),
});

export const createSessionFormSchema = z.object({
  sessionType: z.enum(['REGULAR', 'EXTRA_CLASS', 'MAKEUP_CLASS', 'CANCELLED']).default('REGULAR'),
  durationMinutes: z.coerce.number().int().min(15).max(360).default(90),
  entries: z.array(sessionEntryFormSchema).min(1, 'At least one student entry is required'),
  guardianVisibleRemarks: z.string().max(1000).optional(),
  teacherPrivateNotes: z.string().max(1000).optional(),
});

export type CreateSessionFormValues = z.infer<typeof createSessionFormSchema>;
