import { apiRequest } from './api';
import type { SessionLog, Tuition } from '@/types';

export interface SharedGuardianTuitionView {
  tuition: Tuition;
  recentSessions?: SessionLog[];
  teacher?: {
    name: string;
    institution?: string;
    isVerifiedTutor?: boolean;
  };
}

export interface ContactRequestItem {
  _id: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'REVOKED' | 'EXPIRED';
  message?: string;
  teacherId?: {
    _id: string;
    name: string;
    teacherProfile?: { institution?: string };
  };
  guardianId?: {
    _id: string;
    name: string;
  };
  createdAt: string;
}

export const guardianApi = {
  getClaimedTuitions() {
    return apiRequest<{ success: boolean; data: { tuitions: Tuition[] } }>(
      '/guardian/tuitions'
    );
  },

  verifySharePin(token: string, pin: string) {
    return apiRequest<{
      success: boolean;
      data: { tuitionId: string; viewToken: string };
    }>(`/guardian/view/${encodeURIComponent(token)}/verify-pin`, {
      method: 'POST',
      body: { pin },
      skipAuth: true,
    });
  },

  getSharedTuition(token: string, viewToken: string) {
    return apiRequest<{ success: boolean; data: SharedGuardianTuitionView }>(
      `/guardian/view/${encodeURIComponent(token)}`,
      {
        skipAuth: true,
        headers: {
          'x-guardian-view-token': viewToken,
        },
      }
    );
  },
};

export const contactApi = {
  requestContact(teacherId: string, message?: string) {
    return apiRequest<{ success: boolean; data: { request: ContactRequestItem } }>(
      '/contact-requests',
      {
        method: 'POST',
        body: { teacherId, message },
      }
    );
  },

  getMyRequests() {
    return apiRequest<{
      success: boolean;
      data: { requests: ContactRequestItem[] };
    }>('/contact-requests/mine');
  },

  getIncomingRequests() {
    return apiRequest<{
      success: boolean;
      data: { requests: ContactRequestItem[] };
    }>('/contact-requests/incoming');
  },

  respondToRequest(id: string, action: 'APPROVE' | 'REJECT') {
    return apiRequest<{ success: boolean; data: { request: ContactRequestItem } }>(
      `/contact-requests/${encodeURIComponent(id)}/respond`,
      {
        method: 'POST',
        body: { action },
      }
    );
  },
};
