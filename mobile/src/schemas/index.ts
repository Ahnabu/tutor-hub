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

const strongPassword = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .regex(/[A-Z]/, 'Must contain at least one uppercase letter')
  .regex(/[0-9]/, 'Must contain at least one number')
  .regex(/[^A-Za-z0-9]/, 'Must contain at least one special character');

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100),
  email: z.string().trim().email('Valid email is required').toLowerCase(),
  phone: z
    .string()
    .trim()
    .regex(/^(\+?880|0)?1[3-9]\d{8}$/, 'Valid Bangladeshi mobile number required (e.g. 017XXXXXXXX)'),
  password: strongPassword,
  role: z.enum(['TEACHER', 'GUARDIAN']),
});

export type RegisterFormValues = z.infer<typeof registerSchema>;

export const verifyEmailSchema = z.object({
  email: z.string().trim().email('Valid email is required').toLowerCase(),
  otp: z.string().trim().length(6, 'Verification code must be 6 digits'),
});

export type VerifyEmailFormValues = z.infer<typeof verifyEmailSchema>;

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email('Valid email is required').toLowerCase(),
});

export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;

export const resetPasswordSchema = z.object({
  token: z.string().trim().min(10, 'Reset token is required'),
  newPassword: strongPassword,
});

export type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;

export const claimGuardianSchema = z.object({
  claimToken: z.string().trim().min(10, 'Claim token is required'),
  otp: z.string().trim().length(6, 'Verification code must be 6 digits'),
  password: strongPassword,
});

export type ClaimGuardianFormValues = z.infer<typeof claimGuardianSchema>;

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

export const applyMarketplaceSchema = z.object({
  message: z
    .string()
    .trim()
    .min(5, 'Application pitch must be at least 5 characters')
    .max(1000),
});

export type ApplyMarketplaceFormValues = z.infer<typeof applyMarketplaceSchema>;

export const createMarketplacePostSchema = z.object({
  title: z.string().trim().min(5, 'Title must be at least 5 characters').max(150),
  description: z.string().trim().min(10, 'Description must be at least 10 characters').max(2000),
  classGrade: z.string().trim().min(1, 'Class / Grade is required'),
  curriculum: z.string().trim().optional(),
  subjectsText: z.string().trim().min(1, 'Enter at least one subject (comma-separated)'),
  area: z.string().trim().min(2, 'Area is required'),
  city: z.string().trim().default('Dhaka'),
  mode: z.enum(['IN_PERSON', 'ONLINE', 'HYBRID']).default('IN_PERSON'),
  daysPerWeek: z.coerce.number().int().min(1).max(7).default(3),
  budgetAmount: z.coerce.number().min(500, 'Minimum budget is 500 BDT'),
  genderPreference: z.enum(['MALE', 'FEMALE', 'ANY']).default('ANY'),
});

export type CreateMarketplacePostFormValues = z.infer<typeof createMarketplacePostSchema>;

export const createTuitionFormSchema = z.object({
  title: z.string().trim().max(100).optional(),
  studentName: z.string().trim().min(2, 'Student name is required').max(100),
  classGrade: z.string().trim().min(1, 'Class / Grade is required').max(50),
  subjectsText: z.string().trim().min(1, 'Enter at least one subject'),
  billingModel: z.enum(['MONTHLY_CYCLE', 'FIXED_WEEKLY']).default('MONTHLY_CYCLE'),
  targetDaysPerCycle: z.coerce.number().int().min(1).max(31).default(12),
  weeklyDays: z.array(z.enum(['SAT', 'SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI'])).default([]),
  monthlyFee: z.coerce.number().positive('Monthly fee must be positive'),
  guardianName: z.string().trim().max(100).optional(),
  guardianPhone: z
    .string()
    .trim()
    .regex(/^(\+?880|0)?1[3-9]\d{8}$/, 'Valid Bangladeshi guardian phone number required'),
});

export type CreateTuitionFormValues = z.infer<typeof createTuitionFormSchema>;

export const recordPaymentFormSchema = z.object({
  amount: z.coerce.number().positive('Amount must be positive'),
  method: z.enum(['CASH', 'BKASH', 'NAGAD', 'BANK', 'OTHER']).default('CASH'),
  reference: z.string().trim().max(100).optional(),
  note: z.string().trim().max(500).optional(),
  advanceCycle: z.boolean().default(false),
});

export type RecordPaymentFormValues = z.infer<typeof recordPaymentFormSchema>;

export const shareTokenFormSchema = z.object({
  accessPin: z
    .string()
    .trim()
    .regex(/^\d{4,6}$/, 'PIN must be 4 to 6 digits'),
});

export type ShareTokenFormValues = z.infer<typeof shareTokenFormSchema>;

export const createCalendarEventFormSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(160),
  type: z.enum(['TASK', 'MEETING', 'REMINDER']).default('TASK'),
  localDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD'),
  startTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Use HH:mm (24h)'),
  endTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Use HH:mm (24h)'),
  teacherNotes: z.string().trim().max(2000).optional(),
});

export type CreateCalendarEventFormValues = z.infer<typeof createCalendarEventFormSchema>;

export const updateTeacherProfileFormSchema = z.object({
  isPublic: z.boolean().default(false),
  institution: z.string().trim().max(100).optional(),
  department: z.string().trim().max(100).optional(),
  batchOrYear: z.string().trim().max(50).optional(),
  experienceYears: z.coerce.number().min(0).max(50).optional(),
  bio: z.string().trim().max(1000).optional(),
  subjectsText: z.string().trim().optional(),
  areasText: z.string().trim().optional(),
  expectedRateRange: z.string().trim().max(100).optional(),
});

export type UpdateTeacherProfileFormValues = z.infer<typeof updateTeacherProfileFormSchema>;

export const changePasswordFormSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: strongPassword,
});

export type ChangePasswordFormValues = z.infer<typeof changePasswordFormSchema>;

export const verifySharePinFormSchema = z.object({
  tokenInput: z.string().trim().min(6, 'Enter the share link or token'),
  pin: z.string().trim().regex(/^\d{4,6}$/, 'PIN must be 4 to 6 digits'),
});

export type VerifySharePinFormValues = z.infer<typeof verifySharePinFormSchema>;

export const contactSupportFormSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100),
  email: z.string().trim().email('Valid email address is required'),
  phone: z.string().trim().max(30).optional(),
  subject: z.string().trim().min(3, 'Subject is required').max(150),
  message: z.string().trim().min(10, 'Message must be at least 10 characters').max(3000),
});

export type ContactSupportFormValues = z.infer<typeof contactSupportFormSchema>;




