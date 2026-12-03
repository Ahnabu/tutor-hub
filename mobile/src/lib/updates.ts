import { Linking } from 'react-native';
import Constants from 'expo-constants';
import { fetch } from 'expo/fetch';
import { mmkv } from './storage';

const GITHUB_RELEASE_API =
  'https://api.github.com/repos/Ahnabu/tutor-hub/releases/latest';
const FALLBACK_APK_URL =
  'https://github.com/Ahnabu/tutor-hub/releases/latest/download/tutorhub.apk';
const DISMISSED_RELEASE_KEY = 'tutorhub_dismissed_release_at';

export interface AppUpdateInfo {
  hasUpdate: boolean;
  latestTag: string;
  publishedAt: string;
  downloadUrl: string;
  releaseNotes?: string;
}

/**
 * Checks GitHub Releases for a newer TutorHub Android APK build.
 * Compares the release's `published_at` timestamp (or version tag) against
 * the build's embedded release timestamp / dismissed release marker.
 */
export async function checkForAppUpdate(force = false): Promise<AppUpdateInfo | null> {
  try {
    const res = await fetch(GITHUB_RELEASE_API, {
      headers: {
        Accept: 'application/vnd.github+json',
      },
    });
    if (!res.ok) return null;

    const release = (await res.json()) as {
      tag_name?: string;
      published_at?: string;
      body?: string;
      assets?: { name?: string; browser_download_url?: string }[];
    };

    const publishedAt = release.published_at || '';
    const latestTag = release.tag_name || 'mobile-latest';
    const apkAsset = release.assets?.find((a) =>
      a.name?.toLowerCase().endsWith('.apk')
    );
    const downloadUrl = apkAsset?.browser_download_url || FALLBACK_APK_URL;

    // Embedded build timestamp injected at CI build time (if present) or app version
    const buildTime =
      (Constants.expoConfig?.extra?.buildTimestamp as string | undefined) || '';
    const installedVersion = Constants.expoConfig?.version || '1.0.0';

    const dismissedAt = mmkv.getString(DISMISSED_RELEASE_KEY);
    if (!force && dismissedAt && dismissedAt === publishedAt) {
      return {
        hasUpdate: false,
        latestTag,
        publishedAt,
        downloadUrl,
        releaseNotes: release.body,
      };
    }

    // If release tag carries a semver newer than installedVersion OR publishedAt is newer than buildTime
    const tagSemverMatch = latestTag.match(/v?(\d+\.\d+\.\d+)/);
    const hasNewerSemver =
      tagSemverMatch && tagSemverMatch[1] !== installedVersion;
    const hasNewerTimestamp =
      !!buildTime && !!publishedAt && new Date(publishedAt) > new Date(buildTime);

    const hasUpdate = Boolean(hasNewerSemver || hasNewerTimestamp);

    return {
      hasUpdate,
      latestTag,
      publishedAt,
      downloadUrl,
      releaseNotes: release.body,
    };
  } catch {
    return null;
  }
}

export function dismissReleasePrompt(publishedAt: string): void {
  if (publishedAt) {
    mmkv.set(DISMISSED_RELEASE_KEY, publishedAt);
  }
}

export async function openUpdateDownload(downloadUrl: string): Promise<void> {
  await Linking.openURL(downloadUrl || FALLBACK_APK_URL);
}
