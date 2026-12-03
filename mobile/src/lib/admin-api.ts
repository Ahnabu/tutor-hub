import { apiRequest } from './api';

export interface AdminStats {
  totalUsers: number;
  totalTeachers: number;
  verifiedTeachers: number;
  pendingVerifications: number;
  totalGuardians: number;
  totalTuitions: number;
  activeTuitions: number;
  totalSessions: number;
  openMarketplacePosts: number;
}

export interface PendingVerificationItem {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  institution?: string;
  department?: string;
  verificationDocs: { url: string; docType: string }[];
}

export interface AdminUserItem {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  roles: string[];
  accountStatus: string;
}

export interface AdminTuitionItem {
  id: string;
  title: string;
  status: 'ACTIVE' | 'PAUSED' | 'ARCHIVED';
  agreedFee?: number;
  teacher?: { name?: string };
  guardian?: { name?: string; label?: string };
}

export interface AdminSystemConfig {
  maintenanceMode: boolean;
  requireAdminApprovalForPosts: boolean;
  forceManualApproval: boolean;
  contactRequestDailyLimit: number;
}

export const adminApi = {
  getStats() {
    return apiRequest<{ success: boolean; data: { stats: AdminStats } }>(
      '/admin/stats'
    );
  },
  getVerifications() {
    return apiRequest<{
      success: boolean;
      data: { verifications: PendingVerificationItem[] };
    }>('/admin/verifications');
  },
  reviewVerification(
    teacherId: string,
    action: 'APPROVE' | 'REJECT',
    rejectionReason?: string
  ) {
    return apiRequest<{ success: boolean }>(
      `/admin/verifications/${encodeURIComponent(teacherId)}/review`,
      {
        method: 'POST',
        body: { action, rejectionReason },
      }
    );
  },
  getUsers(params?: { search?: string; role?: string }) {
    const qs = new URLSearchParams();
    if (params?.search) qs.set('search', params.search);
    if (params?.role && params.role !== 'ALL') qs.set('role', params.role);
    const q = qs.toString();
    return apiRequest<{
      success: boolean;
      data: { users: AdminUserItem[]; total: number };
    }>(`/admin/users${q ? `?${q}` : ''}`);
  },
  updateUserStatus(
    userId: string,
    accountStatus: 'ACTIVE' | 'SUSPENDED',
    suspensionReason?: string
  ) {
    return apiRequest<{ success: boolean }>(
      `/admin/users/${encodeURIComponent(userId)}/status`,
      {
        method: 'PATCH',
        body: { accountStatus, suspensionReason },
      }
    );
  },
  getTuitions(status?: string) {
    const qs = status && status !== 'ALL' ? `?status=${status}` : '';
    return apiRequest<{
      success: boolean;
      data: { tuitions: AdminTuitionItem[]; total: number };
    }>(`/admin/tuitions${qs}`);
  },
  updateTuitionStatus(
    tuitionId: string,
    status: 'ACTIVE' | 'PAUSED' | 'ARCHIVED'
  ) {
    return apiRequest<{ success: boolean }>(
      `/admin/tuitions/${encodeURIComponent(tuitionId)}/status`,
      {
        method: 'PATCH',
        body: { status },
      }
    );
  },
  getConfig() {
    return apiRequest<{ success: boolean; data: { config: AdminSystemConfig } }>(
      '/admin/config'
    );
  },
  updateConfig(patch: Partial<AdminSystemConfig>) {
    return apiRequest<{ success: boolean; data: { config: AdminSystemConfig } }>(
      '/admin/config',
      {
        method: 'PATCH',
        body: patch,
      }
    );
  },
};
