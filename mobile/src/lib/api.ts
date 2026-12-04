import { fetch } from 'expo/fetch';
import { tokenStorage } from './storage';
import type { IUser } from '@/types';

export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/, '') ||
  'https://backend-five-rosy-71.vercel.app/api/v1';

export class ApiError extends Error {
  status: number;
  code?: string;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

let refreshPromise: Promise<string | null> | null = null;
let onSessionExpired: (() => void) | null = null;

export function setOnSessionExpired(handler: (() => void) | null): void {
  onSessionExpired = handler;
}

async function refreshAccessToken(): Promise<string | null> {
  if (refreshPromise) {
    return refreshPromise;
  }

  refreshPromise = (async () => {
    try {
      const refreshToken = await tokenStorage.getRefreshToken();
      if (!refreshToken) {
        return null;
      }

      const res = await fetch(`${API_BASE_URL}/auth/refresh`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'tutorhub',
          'X-Client-Type': 'mobile',
        },
        body: JSON.stringify({ refreshToken }),
      });

      if (!res.ok) {
        await tokenStorage.clearTokens();
        onSessionExpired?.();
        return null;
      }

      const json = (await res.json()) as {
        data?: { accessToken?: string; refreshToken?: string };
      };

      const newAccess = json.data?.accessToken;
      const newRefresh = json.data?.refreshToken;

      if (!newAccess) {
        await tokenStorage.clearTokens();
        onSessionExpired?.();
        return null;
      }

      await tokenStorage.setTokens(newAccess, newRefresh);
      return newAccess;
    } catch {
      return null;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  body?: unknown;
  skipAuth?: boolean;
  headers?: Record<string, string>;
  signal?: AbortSignal;
}

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {}
): Promise<T> {
  const { method = 'GET', body, skipAuth = false, headers: extraHeaders, signal } = options;
  const url = `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;

  const makeHeaders = async (overrideToken?: string): Promise<Record<string, string>> => {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'X-Requested-With': 'tutorhub',
      'X-Client-Type': 'mobile',
      ...(extraHeaders || {}),
    };

    if (!skipAuth) {
      const token = overrideToken ?? (await tokenStorage.getAccessToken());
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
    }

    return headers;
  };

  let res = await fetch(url, {
    method,
    headers: await makeHeaders(),
    body: body !== undefined ? JSON.stringify(body) : undefined,
    signal,
  });

  // Single-flight 401 refresh rotation
  if (res.status === 401 && !skipAuth && !path.includes('/auth/refresh')) {
    const newToken = await refreshAccessToken();
    if (newToken) {
      res = await fetch(url, {
        method,
        headers: await makeHeaders(newToken),
        body: body !== undefined ? JSON.stringify(body) : undefined,
        signal,
      });
    }
  }

  const text = await res.text();
  let parsed: any = null;
  if (text) {
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = null;
    }
  }

  if (!res.ok) {
    const msg =
      parsed?.error?.message ||
      parsed?.message ||
      `Request failed with status ${res.status}`;
    const code = parsed?.error?.code || parsed?.code;
    throw new ApiError(msg, res.status, code);
  }

  return parsed as T;
}

export const authApi = {
  login(identifier: string, password: string) {
    return apiRequest<{
      data: { user: IUser; accessToken: string; refreshToken?: string };
    }>('/auth/login', {
      method: 'POST',
      body: { identifier, password },
      skipAuth: true,
    });
  },
  register(payload: {
    name: string;
    email: string;
    phone: string;
    password: string;
    role: 'TEACHER' | 'GUARDIAN';
  }) {
    return apiRequest<{ data: { message: string; email: string } }>(
      '/auth/register',
      {
        method: 'POST',
        body: payload,
        skipAuth: true,
      }
    );
  },
  verifyEmail(email: string, otp: string) {
    return apiRequest<{
      data: { user: IUser; accessToken: string; refreshToken?: string };
    }>('/auth/verify-email', {
      method: 'POST',
      body: { email, otp },
      skipAuth: true,
    });
  },
  resendOtp(email: string) {
    return apiRequest<{ data: { message: string } }>('/auth/resend-otp', {
      method: 'POST',
      body: { email },
      skipAuth: true,
    });
  },
  forgotPassword(email: string) {
    return apiRequest<{ data: { message: string } }>('/auth/forgot-password', {
      method: 'POST',
      body: { email },
      skipAuth: true,
    });
  },
  resetPassword(token: string, newPassword: string) {
    return apiRequest<{ data: { message: string } }>('/auth/reset-password', {
      method: 'POST',
      body: { token, newPassword },
      skipAuth: true,
    });
  },
  claimStart(claimToken: string) {
    return apiRequest<{ data: { message: string; maskedDestination?: string } }>(
      '/auth/claim-guardian/start',
      {
        method: 'POST',
        body: { claimToken },
        skipAuth: true,
      }
    );
  },
  claimVerify(claimToken: string, otp: string, password: string) {
    return apiRequest<{
      data: { user: IUser; accessToken: string; refreshToken?: string };
    }>('/auth/claim-guardian/verify', {
      method: 'POST',
      body: { claimToken, otp, password },
      skipAuth: true,
    });
  },
  getMe() {
    return apiRequest<{ data: { user: IUser } }>('/auth/me');
  },
  logout(refreshToken?: string | null) {
    return apiRequest<{ data: { message: string } }>('/auth/logout', {
      method: 'POST',
      body: refreshToken ? { refreshToken } : {},
    });
  },
  logoutAll() {
    return apiRequest<{ data: { message: string } }>('/auth/logout-all', {
      method: 'POST',
    });
  },
  changePassword(currentPassword: string, newPassword: string) {
    return apiRequest<{ success: boolean; message: string }>(
      '/auth/change-password',
      {
        method: 'POST',
        body: { currentPassword, newPassword },
      }
    );
  },
};

export const supportApi = {
  sendContact(payload: {
    name: string;
    email: string;
    phone?: string;
    subject: string;
    message: string;
  }) {
    return apiRequest<{ success: boolean; message: string }>(
      '/support/contact',
      {
        method: 'POST',
        body: { ...payload, source: 'mobile' },
        skipAuth: true,
      }
    );
  },
};
