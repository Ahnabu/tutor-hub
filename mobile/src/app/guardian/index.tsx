import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  Text,
  View,
} from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { AlertCircle, BookOpen, Lock, Users } from 'lucide-react-native';
import { guardianApi } from '@/lib/guardian-api';
import type { Tuition } from '@/types';

export default function GuardianPortalScreen() {
  const router = useRouter();

  const { data, isLoading, isFetching, isError, refetch } = useQuery({
    queryKey: ['guardian-tuitions'],
    queryFn: () => guardianApi.getClaimedTuitions(),
  });

  const tuitions = data?.data?.tuitions ?? [];

  const renderItem = ({ item }: { item: Tuition }) => {
    const completed = item.currentCycle?.completedDays ?? 0;
    const target = item.scheduleConfig?.targetDaysPerCycle || 12;
    const pct = Math.min(100, Math.round((completed / target) * 100));

    return (
      <View className="mb-3 rounded-2xl border border-slate-200 bg-surface p-4 dark:border-slate-800 dark:bg-surface-dark">
        <View className="flex-row items-start justify-between">
          <View className="flex-1 pr-2">
            <Text className="text-base font-bold text-slate-900 dark:text-slate-50">
              {item.title}
            </Text>
            <View className="mt-1 flex-row items-center">
              <Users size={13} color="#64748b" />
              <Text className="ml-1 text-xs text-slate-500 dark:text-slate-400">
                {item.students.map((s) => s.name).join(', ')}
              </Text>
            </View>
          </View>
          <View className="rounded-full bg-emerald-100 px-2.5 py-0.5 dark:bg-emerald-950/60">
            <Text className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
              {item.currentCycle?.paymentStatus ?? 'PENDING'}
            </Text>
          </View>
        </View>

        <View className="mt-3">
          <View className="mb-1 flex-row justify-between">
            <Text className="text-xs text-slate-500 dark:text-slate-400">
              Cycle {item.currentCycle?.cycleNumber ?? 1}: {completed}/{target} classes
            </Text>
            <Text className="text-xs font-semibold text-emerald-accent dark:text-emerald-bright">
              {pct}%
            </Text>
          </View>
          <View className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <View
              className="h-full rounded-full bg-emerald-accent"
              style={{ width: `${pct}%` }}
            />
          </View>
        </View>
      </View>
    );
  };

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-canvas dark:bg-canvas-dark">
        <ActivityIndicator size="large" color="#059669" />
      </View>
    );
  }

  if (isError && tuitions.length === 0) {
    return (
      <View className="flex-1 items-center justify-center bg-canvas px-6 dark:bg-canvas-dark">
        <AlertCircle size={36} color="#e11d48" />
        <Text className="mt-3 text-base font-semibold text-slate-900 dark:text-slate-100">
          Could not load guardian tuitions
        </Text>
        <Pressable
          onPress={() => void refetch()}
          className="mt-4 rounded-xl bg-emerald-accent px-5 py-2.5"
        >
          <Text className="text-sm font-semibold text-white">Retry</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-canvas dark:bg-canvas-dark">
      <View className="px-4 pb-2 pt-3">
        <Pressable
          onPress={() => router.push('/guardian/view')}
          className="flex-row items-center justify-center rounded-xl border border-indigo-200 bg-indigo-50 py-2.5 dark:border-indigo-900/60 dark:bg-indigo-950/30"
        >
          <Lock size={14} color="#4f46e5" />
          <Text className="ml-1.5 text-xs font-semibold text-indigo-700 dark:text-indigo-300">
            Open Share Link with PIN
          </Text>
        </Pressable>
      </View>

      <FlashList
        data={tuitions}
        keyExtractor={(item) => item._id}
        renderItem={renderItem}
        contentContainerStyle={{ padding: 16 }}
        refreshControl={
          <RefreshControl
            refreshing={isFetching && !isLoading}
            onRefresh={() => {
              void refetch();
            }}
            tintColor="#059669"
          />
        }
        ListEmptyComponent={
          <View className="mt-16 items-center px-6">
            <BookOpen size={40} color="#94a3b8" />
            <Text className="mt-3 text-base font-semibold text-slate-900 dark:text-slate-100">
              No linked tuitions yet
            </Text>
            <Text className="mt-1 text-center text-xs text-slate-500 dark:text-slate-400">
              Use your tutor&apos;s share link + PIN or claim your guardian account.
            </Text>
          </View>
        }
      />
    </View>
  );
}
