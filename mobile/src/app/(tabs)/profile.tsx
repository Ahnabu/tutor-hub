import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import Constants from 'expo-constants';
import {
  Download,
  LogIn,
  LogOut,
  Mail,
  Phone,
  ShieldCheck,
  User,
  UserPlus,
} from 'lucide-react-native';
import { useAuth } from '@/context/AuthContext';
import { checkForAppUpdate, openUpdateDownload } from '@/lib/updates';

export default function ProfileScreen() {
  const { user, isAuthenticated, signOut } = useAuth();
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);
  const [checkingUpdate, setCheckingUpdate] = useState(false);

  const appVersion = Constants.expoConfig?.version || '1.0.0';

  const handleCheckUpdate = async () => {
    setCheckingUpdate(true);
    try {
      const info = await checkForAppUpdate(true);
      if (!info) {
        Alert.alert('Update Check Failed', 'Could not reach GitHub Releases. Please try again later.');
        return;
      }
      if (info.hasUpdate) {
        Alert.alert(
          'Update Available',
          `A new release (${info.latestTag}) is ready to download.`,
          [
            { text: 'Later', style: 'cancel' },
            {
              text: 'Download APK',
              onPress: () => {
                void openUpdateDownload(info.downloadUrl);
              },
            },
          ]
        );
      } else {
        Alert.alert('Up to Date', `You are running TutorHub v${appVersion} (latest).`);
      }
    } finally {
      setCheckingUpdate(false);
    }
  };

  const handleLogout = () => {
    Alert.alert(
      'Sign Out',
      'This will clear your saved session and offline cache on this device.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            setSigningOut(true);
            try {
              await signOut();
            } finally {
              setSigningOut(false);
            }
          },
        },
      ]
    );
  };

  return (
    <ScrollView
      className="flex-1 bg-canvas px-4 pt-4 dark:bg-canvas-dark"
      contentContainerClassName="pb-10"
    >
      {isAuthenticated && user ? (
        <>
          <View className="items-center rounded-2xl border border-slate-200 bg-surface p-6 dark:border-slate-800 dark:bg-surface-dark">
            {user.avatarUrl ? (
              <Image
                source={{ uri: user.avatarUrl }}
                style={{ width: 76, height: 76, borderRadius: 38 }}
                contentFit="cover"
                transition={200}
              />
            ) : (
              <View className="h-20 w-20 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-950/60">
                <User size={34} color="#059669" />
              </View>
            )}

            <Text className="mt-3 text-xl font-bold text-slate-900 dark:text-slate-50">
              {user.name}
            </Text>

            <View className="mt-1.5 flex-row items-center rounded-full bg-emerald-100 px-3 py-1 dark:bg-emerald-950/60">
              <ShieldCheck size={14} color="#059669" />
              <Text className="ml-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                {user.teacherProfile?.isVerifiedTutor
                  ? 'Verified Tutor'
                  : user.roles.join(' • ')}
              </Text>
            </View>
          </View>

          <View className="mt-4 rounded-2xl border border-slate-200 bg-surface p-4 dark:border-slate-800 dark:bg-surface-dark">
            <Text className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Account Details
            </Text>

            {user.email ? (
              <View className="flex-row items-center py-2.5">
                <Mail size={16} color="#64748b" />
                <Text className="ml-3 text-sm text-slate-700 dark:text-slate-300">
                  {user.email}
                </Text>
              </View>
            ) : null}

            {user.phone ? (
              <View className="flex-row items-center border-t border-slate-100 py-2.5 dark:border-slate-800">
                <Phone size={16} color="#64748b" />
                <Text className="ml-3 text-sm text-slate-700 dark:text-slate-300">
                  {user.phone}
                </Text>
              </View>
            ) : null}

            {user.teacherProfile?.institution ? (
              <View className="border-t border-slate-100 pt-2.5 dark:border-slate-800">
                <Text className="text-xs text-slate-400">Institution</Text>
                <Text className="mt-0.5 text-sm font-medium text-slate-800 dark:text-slate-200">
                  {user.teacherProfile.institution}
                  {user.teacherProfile.department
                    ? ` • ${user.teacherProfile.department}`
                    : ''}
                </Text>
              </View>
            ) : null}
          </View>
        </>
      ) : (
        <View className="rounded-2xl border border-slate-200 bg-surface p-6 dark:border-slate-800 dark:bg-surface-dark">
          <View className="mb-3 h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 dark:bg-emerald-950/60">
            <User size={26} color="#059669" />
          </View>
          <Text className="text-lg font-bold text-slate-900 dark:text-slate-50">
            Sign in to TutorHub
          </Text>
          <Text className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
            Access your tuitions, daily Next-Day Memory session logs, or guardian
            dashboard.
          </Text>

          <View className="mt-4 gap-2.5">
            <Pressable
              onPress={() => router.push('/login')}
              className="h-11 flex-row items-center justify-center rounded-xl bg-emerald-accent active:opacity-90"
            >
              <LogIn size={16} color="#ffffff" />
              <Text className="ml-2 text-sm font-semibold text-white">Sign In</Text>
            </Pressable>

            <Pressable
              onPress={() => router.push('/register')}
              className="h-11 flex-row items-center justify-center rounded-xl border border-slate-200 bg-slate-50 active:opacity-80 dark:border-slate-700 dark:bg-elevated-dark"
            >
              <UserPlus size={16} color="#059669" />
              <Text className="ml-2 text-sm font-semibold text-slate-800 dark:text-slate-200">
                Create Account
              </Text>
            </Pressable>
          </View>
        </View>
      )}

      {/* App Updates & Support */}
      <View className="mt-4 rounded-2xl border border-slate-200 bg-surface p-4 dark:border-slate-800 dark:bg-surface-dark">
        <View className="flex-row items-center justify-between">
          <View>
            <Text className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              App Updates
            </Text>
            <Text className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Installed version: v{appVersion}
            </Text>
          </View>

          <Pressable
            onPress={() => void handleCheckUpdate()}
            disabled={checkingUpdate}
            className="flex-row items-center rounded-xl bg-slate-100 px-3.5 py-2 active:opacity-80 dark:bg-elevated-dark"
          >
            {checkingUpdate ? (
              <ActivityIndicator size="small" color="#059669" />
            ) : (
              <>
                <Download size={14} color="#059669" />
                <Text className="ml-1.5 text-xs font-semibold text-emerald-accent dark:text-emerald-bright">
                  Check Now
                </Text>
              </>
            )}
          </Pressable>
        </View>

        <Pressable
          onPress={() => router.push('/contact')}
          className="mt-3 flex-row items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800"
        >
          <Text className="text-xs font-semibold text-slate-700 dark:text-slate-200">
            Contact Support
          </Text>
          <Mail size={15} color="#059669" />
        </Pressable>
      </View>

      {isAuthenticated ? (
        <>
          {user?.roles?.includes('TEACHER') ? (
            <Pressable
              onPress={() => router.push('/teacher-profile')}
              className="mt-4 h-12 flex-row items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 active:opacity-80 dark:border-emerald-900/60 dark:bg-emerald-950/30"
            >
              <ShieldCheck size={17} color="#059669" />
              <Text className="ml-2 text-sm font-semibold text-emerald-700 dark:text-emerald-300">
                Edit Public Tutor Profile
              </Text>
            </Pressable>
          ) : null}

          {user?.roles?.includes('GUARDIAN') ? (
            <Pressable
              onPress={() => router.push('/guardian')}
              className="mt-3 h-12 flex-row items-center justify-center rounded-xl border border-indigo-200 bg-indigo-50 active:opacity-80 dark:border-indigo-900/60 dark:bg-indigo-950/30"
            >
              <ShieldCheck size={17} color="#4f46e5" />
              <Text className="ml-2 text-sm font-semibold text-indigo-700 dark:text-indigo-300">
                Open Guardian Portal
              </Text>
            </Pressable>
          ) : null}

          {user?.roles?.includes('ADMIN') ? (
            <Pressable
              onPress={() => router.push('/admin')}
              className="mt-3 h-12 flex-row items-center justify-center rounded-xl border border-indigo-200 bg-indigo-50 active:opacity-80 dark:border-indigo-900/60 dark:bg-indigo-950/30"
            >
              <ShieldCheck size={17} color="#4f46e5" />
              <Text className="ml-2 text-sm font-semibold text-indigo-700 dark:text-indigo-300">
                Open Admin Command Center
              </Text>
            </Pressable>
          ) : null}

          <View className="mt-3 flex-row gap-2.5">
            <Pressable
              onPress={() => router.push('/contacts')}
              className="h-11 flex-1 items-center justify-center rounded-xl border border-slate-200 bg-surface dark:border-slate-800 dark:bg-surface-dark"
            >
              <Text className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                Contact Requests
              </Text>
            </Pressable>
            <Pressable
              onPress={() => router.push('/security')}
              className="h-11 flex-1 items-center justify-center rounded-xl border border-slate-200 bg-surface dark:border-slate-800 dark:bg-surface-dark"
            >
              <Text className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                Security
              </Text>
            </Pressable>
          </View>

          <Pressable
            onPress={handleLogout}
          disabled={signingOut}
          className="mt-6 h-12 flex-row items-center justify-center rounded-xl border border-rose-200 bg-rose-50 active:opacity-80 dark:border-rose-900/60 dark:bg-rose-950/30"
        >
          {signingOut ? (
            <ActivityIndicator color="#e11d48" />
          ) : (
            <>
              <LogOut size={18} color="#e11d48" />
              <Text className="ml-2 text-sm font-semibold text-rose-600 dark:text-rose-400">
                Sign Out
              </Text>
            </>
          )}
        </Pressable>
        </>
      ) : null}
    </ScrollView>
  );
}
