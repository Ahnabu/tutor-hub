import { apiRequest } from './api';
import type {
  MarketplacePost,
  PublicTeacher,
  PublicTeacherDetail,
  TeachingMode,
} from '@/types';

export const teachersApi = {
  list(params?: {
    search?: string;
    subject?: string;
    area?: string;
    page?: number;
    limit?: number;
  }) {
    const qs = new URLSearchParams();
    if (params?.search) qs.set('search', params.search);
    if (params?.subject) qs.set('subject', params.subject);
    if (params?.area) qs.set('area', params.area);
    if (params?.page) qs.set('page', String(params.page));
    if (params?.limit) qs.set('limit', String(params.limit));
    const q = qs.toString();

    return apiRequest<{
      success: boolean;
      data: { teachers: PublicTeacher[]; total: number };
    }>(`/teachers${q ? `?${q}` : ''}`, { skipAuth: true });
  },

  getByIdentifier(identifier: string) {
    return apiRequest<{
      success: boolean;
      data: { teacher: PublicTeacherDetail };
    }>(`/teachers/${encodeURIComponent(identifier)}`, { skipAuth: true });
  },
};

export const marketplaceApi = {
  listPosts(params?: {
    search?: string;
    area?: string;
    subject?: string;
    mode?: TeachingMode;
    page?: number;
    limit?: number;
  }) {
    const qs = new URLSearchParams();
    if (params?.search) qs.set('search', params.search);
    if (params?.area) qs.set('area', params.area);
    if (params?.subject) qs.set('subject', params.subject);
    if (params?.mode) qs.set('mode', params.mode);
    if (params?.page) qs.set('page', String(params.page));
    if (params?.limit) qs.set('limit', String(params.limit));
    const q = qs.toString();

    return apiRequest<{
      success: boolean;
      data: { posts: MarketplacePost[]; total: number };
    }>(`/marketplace/posts${q ? `?${q}` : ''}`, { skipAuth: true });
  },

  getPostById(id: string) {
    return apiRequest<{
      success: boolean;
      data: { post: MarketplacePost };
    }>(`/marketplace/posts/${encodeURIComponent(id)}`, { skipAuth: true });
  },

  applyToPost(id: string, message: string) {
    return apiRequest<{ success: boolean; data: { application: unknown } }>(
      `/marketplace/posts/${encodeURIComponent(id)}/apply`,
      {
        method: 'POST',
        body: { message },
      }
    );
  },

  createPost(payload: {
    title: string;
    description: string;
    classGrade: string;
    curriculum?: string;
    subjects: string[];
    area: string;
    city: string;
    mode: TeachingMode;
    daysPerWeek?: number;
    budgetAmount: number;
    genderPreference: 'MALE' | 'FEMALE' | 'ANY';
  }) {
    return apiRequest<{ success: boolean; data: { post: MarketplacePost } }>(
      '/marketplace/posts',
      {
        method: 'POST',
        body: payload,
      }
    );
  },
};
