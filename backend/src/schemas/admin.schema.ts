import { z } from 'zod';

export const reviewVerificationSchema = z.object({
  action: z.enum(['APPROVE', 'REJECT']),
  rejectionReason: z.string().max(500).optional(),
});

export const updateSystemConfigSchema = z.object({
  maintenanceMode: z.boolean().optional(),
  requireAdminApprovalForPosts: z.boolean().optional(),
  forceManualApproval: z.boolean().optional(),
  contactRequestDailyLimit: z.number().min(1).max(100).optional(),
});

export const updateUserStatusSchema = z.object({
  accountStatus: z.enum(['ACTIVE', 'SUSPENDED']),
  suspensionReason: z.string().trim().max(300).optional(),
});

export const updateAdminTuitionStatusSchema = z.object({
  status: z.enum(['ACTIVE', 'PAUSED', 'ARCHIVED']),
  reason: z.string().trim().max(300).optional(),
});

export type ReviewVerificationInput = z.infer<typeof reviewVerificationSchema>;
export type UpdateSystemConfigInput = z.infer<typeof updateSystemConfigSchema>;
export type UpdateUserStatusInput = z.infer<typeof updateUserStatusSchema>;
export type UpdateAdminTuitionStatusInput = z.infer<typeof updateAdminTuitionStatusSchema>;
