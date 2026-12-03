import * as SecureStore from 'expo-secure-store';
import { createMMKV } from 'react-native-mmkv';
import { createSyncStoragePersister } from '@tanstack/query-sync-storage-persister';

const ACCESS_TOKEN_KEY = 'tutorhub_access_token';
const REFRESH_TOKEN_KEY = 'tutorhub_refresh_token';

/**
 * Hardware-backed secure storage for auth tokens (Keychain on iOS / Keystore on Android).
 * Never store tokens in AsyncStorage or MMKV.
 */
export const tokenStorage = {
  async getAccessToken(): Promise<string | null> {
    return SecureStore.getItemAsync(ACCESS_TOKEN_KEY);
  },
  async getRefreshToken(): Promise<string | null> {
    return SecureStore.getItemAsync(REFRESH_TOKEN_KEY);
  },
  async setTokens(accessToken: string, refreshToken?: string): Promise<void> {
    await SecureStore.setItemAsync(ACCESS_TOKEN_KEY, accessToken);
    if (refreshToken) {
      await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, refreshToken);
    }
  },
  async clearTokens(): Promise<void> {
    await Promise.all([
      SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY),
      SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY),
    ]);
  },
};

/**
 * High-speed C++ JSI MMKV storage for non-sensitive offline query caching.
 */
export const mmkv = createMMKV({ id: 'tutorhub-query-cache' });

const mmkvSyncStorage = {
  setItem: (key: string, value: string) => {
    mmkv.set(key, value);
  },
  getItem: (key: string): string | null => {
    const value = mmkv.getString(key);
    return value ?? null;
  },
  removeItem: (key: string) => {
    mmkv.remove(key);
  },
};

export const queryPersister = createSyncStoragePersister({
  storage: mmkvSyncStorage,
  key: 'TUTORHUB_REACT_QUERY_CACHE',
});

export function clearOfflineCache(): void {
  mmkv.clearAll();
}
