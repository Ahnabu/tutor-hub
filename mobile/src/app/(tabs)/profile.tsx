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
import { LogOut, Mail, Phone, ShieldCheck, User } from 'lucide-react-native';
import { useAuth } from '@/context/AuthContext';

export default function ProfileScreen() {
  const { user, signOut } = useAuth();
  const [signingOut, setSigningOut] = useState(false);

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
    <ScrollView className="flex-1 bg-canvas px-4 pt-4 dark:bg-canvas-dark">
      <View className="items-center rounded-2xl border border-slate-200 bg-surface p-6 dark:border-slate-800 dark:bg-surface-dark">
        {user?.avatarUrl ? (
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
          {user?.name ?? 'Tutor'}
        </Text>

        <View className="mt-1.5 flex-row items-center rounded-full bg-emerald-100 px-3 py-1 dark:bg-emerald-950/60">
          <ShieldCheck size={14} color="#059669" />
          <Text className="ml-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
            {user?.teacherProfile?.isVerifiedTutor ? 'Verified Tutor' : 'Teacher Account'}
          </Text>
        </View>
      </View>

      <View className="mt-4 rounded-2xl border border-slate-200 bg-surface p-4 dark:border-slate-800 dark:bg-surface-dark">
        <Text className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
          Account Details
        </Text>

        {user?.email ? (
          <View className="flex-row items-center py-2.5">
            <Mail size={16} color="#64748b" />
            <Text className="ml-3 text-sm text-slate-700 dark:text-slate-300">
              {user.email}
            </Text>
          </View>
        ) : null}

        {user?.phone ? (
          <View className="flex-row items-center border-t border-slate-100 py-2.5 dark:border-slate-800">
            <Phone size={16} color="#64748b" />
            <Text className="ml-3 text-sm text-slate-700 dark:text-slate-300">
              {user.phone}
            </Text>
          </View>
        ) : null}

        {user?.teacherProfile?.institution ? (
          <View className="border-t border-slate-100 pt-2.5 dark:border-slate-800">
            <Text className="text-xs text-slate-400">Institution</Text>
            <Text className="mt-0.5 text-sm font-medium text-slate-800 dark:text-slate-200">
              {user.teacherProfile.institution}
              {user.teacherProfile.department ? ` • ${user.teacherProfile.department}` : ''}
            </Text>
          </View>
        ) : null}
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
    </ScrollView>
  );
}
