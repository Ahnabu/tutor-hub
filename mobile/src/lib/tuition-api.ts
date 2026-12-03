import { apiRequest } from './api';
import type {
  BillingModel,
  MemoryPrefill,
  Pagination,
  PaymentMethod,
  SessionLog,
  Tuition,
  TuitionStatus,
  WeekDay,
} from '@/types';
import type { CreateSessionFormValues } from '@/schemas';

export const tuitionApi = {
  list(params?: { status?: TuitionStatus; page?: number; limit?: number }) {
    const search = new URLSearchParams();
    if (params?.status) search.set('status', params.status);
    if (params?.page) search.set('page', String(params.page));
    if (params?.limit) search.set('limit', String(params.limit));
    const qs = search.toString();

    return apiRequest<{
      success: boolean;
      data: { tuitions: Tuition[]; pagination?: Pagination };
    }>(`/tuitions${qs ? `?${qs}` : ''}`);
  },

  getById(tuitionId: string) {
    return apiRequest<{ success: boolean; data: { tuition: Tuition } }>(
      `/tuitions/${tuitionId}`
    );
  },

  create(payload: {
    title?: string;
    students: {
      name: string;
      classGrade: string;
      subjects: string[];
    }[];
    scheduleConfig: {
      billingModel: BillingModel;
      targetDaysPerCycle: number;
      weeklyDays: WeekDay[];
      durationMinutes: number;
    };
    monthlyFee: number;
    guardianName?: string;
    guardianPhone: string;
  }) {
    return apiRequest<{ success: boolean; data: { tuition: Tuition } }>(
      '/tuitions',
      {
        method: 'POST',
        body: payload,
      }
    );
  },

  updateStatus(tuitionId: string, status: TuitionStatus) {
    return apiRequest<{ success: boolean; data: { tuition: Tuition } }>(
      `/tuitions/${tuitionId}`,
      {
        method: 'PATCH',
        body: { status },
      }
    );
  },

  archive(tuitionId: string) {
    return apiRequest<{ success: boolean; data: { tuition: Tuition } }>(
      `/tuitions/${tuitionId}/archive`,
      { method: 'POST' }
    );
  },

  recordPayment(
    tuitionId: string,
    payload: {
      amount: number;
      method: PaymentMethod;
      reference?: string;
      note?: string;
      advanceCycle: boolean;
    }
  ) {
    return apiRequest<{ success: boolean; data: { tuition: Tuition } }>(
      `/tuitions/${tuitionId}/record-payment`,
      {
        method: 'POST',
        body: payload,
      }
    );
  },

  generateShareToken(tuitionId: string, accessPin: string) {
    return apiRequest<{
      success: boolean;
      data: { shareToken: string; shareUrl?: string; expiresAt?: string };
    }>(`/tuitions/${tuitionId}/share-token`, {
      method: 'POST',
      body: { accessPin },
    });
  },

  getPrefill(tuitionId: string) {
    return apiRequest<{ success: boolean; data: MemoryPrefill }>(
      `/tuitions/${tuitionId}/sessions/prefill`
    );
  },

  getSessions(tuitionId: string, page = 1, limit = 20) {
    return apiRequest<{
      success: boolean;
      data: {
        sessions: SessionLog[];
        total: number;
        page: number;
        totalPages: number;
      };
    }>(`/tuitions/${tuitionId}/sessions?page=${page}&limit=${limit}`);
  },

  logSession(tuitionId: string, payload: CreateSessionFormValues) {
    const now = new Date();
    const localDate = [
      now.getFullYear(),
      String(now.getMonth() + 1).padStart(2, '0'),
      String(now.getDate()).padStart(2, '0'),
    ].join('-');

    const clientRequestId = `mob-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

    return apiRequest<{ success: boolean; data: { session: SessionLog } }>(
      `/tuitions/${tuitionId}/sessions`,
      {
        method: 'POST',
        body: {
          clientRequestId,
          sessionDate: now.toISOString(),
          sessionLocalDate: localDate,
          sessionType: payload.sessionType,
          durationMinutes: payload.durationMinutes,
          entries: payload.entries,
          guardianVisibleRemarks: payload.guardianVisibleRemarks?.trim() || undefined,
          teacherPrivateNotes: payload.teacherPrivateNotes?.trim() || undefined,
        },
      }
    );
  },
};
