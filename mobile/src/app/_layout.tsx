import '../global.css';

import React, { useEffect, useRef } from 'react';
import { Alert, useColorScheme } from 'react-native';
import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router/react-navigation';
import { Stack, useRouter, useSegments } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { QueryClient } from '@tanstack/react-query';
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { queryPersister } from '@/lib/storage';
import {
  checkForAppUpdate,
  dismissReleasePrompt,
  openUpdateDownload,
} from '@/lib/updates';

SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,
      gcTime: 1000 * 60 * 60 * 24,
      retry: 1,
    },
  },
});

const AUTH_ROUTES = new Set([
  'login',
  'register',
  'verify-email',
  'forgot-password',
  'reset-password',
  'claim-guardian',
]);

function RootNavigator() {
  const { isHydrated, isAuthenticated, user } = useAuth();
  const segments = useSegments();
  const router = useRouter();
  const hasCheckedUpdate = useRef(false);
  const lastAuthState = useRef<boolean | null>(null);

  useEffect(() => {
    if (!isHydrated) return;

    SplashScreen.hideAsync().catch(() => {});

    const rootSegment = segments[0] as string | undefined;
    const inAuthScreen = rootSegment ? AUTH_ROUTES.has(rootSegment) : false;
    const prevAuth = lastAuthState.current;
    lastAuthState.current = isAuthenticated;

    // If user just signed in or booted authenticated on an auth screen -> route by role
    if (isAuthenticated && (inAuthScreen || prevAuth === null)) {
      if (user?.roles?.includes('ADMIN')) {
        router.replace('/admin');
      } else if (user?.roles?.includes('TEACHER')) {
        router.replace('/(tabs)');
      } else if (user?.roles?.includes('GUARDIAN')) {
        router.replace('/guardian');
      } else {
        router.replace('/(tabs)/home');
      }
    } else if (!isAuthenticated && prevAuth === null && !inAuthScreen) {
      // Guest boot -> land on Home page
      router.replace('/(tabs)/home');
    } else if (!isAuthenticated && prevAuth === true) {
      // Just signed out -> return to Home
      router.replace('/(tabs)/home');
    }
  }, [isHydrated, isAuthenticated, user, segments, router]);

  useEffect(() => {
    if (!isHydrated || hasCheckedUpdate.current) return;
    hasCheckedUpdate.current = true;

    checkForAppUpdate().then((info) => {
      if (!info?.hasUpdate) return;
      Alert.alert(
        'Update Available',
        `A newer version of TutorHub (${info.latestTag}) is available. Download and install the latest APK?`,
        [
          {
            text: 'Later',
            style: 'cancel',
            onPress: () => dismissReleasePrompt(info.publishedAt),
          },
          {
            text: 'Update Now',
            onPress: () => {
              void openUpdateDownload(info.downloadUrl);
            },
          },
        ]
      );
    });
  }, [isHydrated]);

  if (!isHydrated) {
    return null;
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="login" options={{ headerShown: true, title: 'Sign In' }} />
      <Stack.Screen name="register" options={{ headerShown: true, title: 'Create Account' }} />
      <Stack.Screen name="verify-email" options={{ headerShown: true, title: 'Verify Email' }} />
      <Stack.Screen name="forgot-password" options={{ headerShown: true, title: 'Reset Password' }} />
      <Stack.Screen name="claim-guardian" options={{ headerShown: true, title: 'Claim Guardian Account' }} />
      <Stack.Screen name="teachers/[slug]" options={{ headerShown: true, title: 'Tutor Resume' }} />
      <Stack.Screen name="marketplace/[id]" options={{ headerShown: true, title: 'Tuition Requirement' }} />
      <Stack.Screen
        name="marketplace/create"
        options={{ headerShown: true, title: 'Post Tuition Requirement', presentation: 'modal' }}
      />
      <Stack.Screen
        name="tuition/create"
        options={{ headerShown: true, title: 'New Tuition', presentation: 'modal' }}
      />
      <Stack.Screen
        name="tuition/[id]"
        options={{ headerShown: true, title: 'Tuition Details' }}
      />
      <Stack.Screen
        name="tuition/[id]/log-session"
        options={{
          headerShown: true,
          title: 'Log Daily Session',
          presentation: 'modal',
        }}
      />
      <Stack.Screen
        name="tuition/[id]/payment"
        options={{
          headerShown: true,
          title: 'Record Payment',
          presentation: 'modal',
        }}
      />
      <Stack.Screen
        name="tuition/[id]/share"
        options={{
          headerShown: true,
          title: 'Share Guardian Link',
          presentation: 'modal',
        }}
      />
      <Stack.Screen
        name="calendar"
        options={{ headerShown: true, title: 'Teacher Calendar' }}
      />
      <Stack.Screen
        name="teacher-profile"
        options={{ headerShown: true, title: 'Edit Public Profile' }}
      />
      <Stack.Screen
        name="guardian/index"
        options={{ headerShown: true, title: 'Guardian Portal' }}
      />
      <Stack.Screen
        name="guardian/view"
        options={{ headerShown: true, title: 'Shared Progress (PIN)' }}
      />
      <Stack.Screen
        name="contacts"
        options={{ headerShown: true, title: 'Contact Requests' }}
      />
      <Stack.Screen
        name="security"
        options={{ headerShown: true, title: 'Account & Security' }}
      />
      <Stack.Screen
        name="admin"
        options={{ headerShown: true, title: 'Admin Command Center' }}
      />
      <Stack.Screen
        name="contact"
        options={{ headerShown: true, title: 'Contact Support' }}
      />
    </Stack>
  );
}

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <PersistQueryClientProvider
      client={queryClient}
      persistOptions={{ persister: queryPersister }}
    >
      <AuthProvider>
        <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
          <RootNavigator />
        </ThemeProvider>
      </AuthProvider>
    </PersistQueryClientProvider>
  );
}
