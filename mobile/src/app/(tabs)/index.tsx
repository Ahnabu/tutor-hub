import React, { useMemo, useState } from 'react';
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
import {
  AlertCircle,
  BookOpen,
  Calendar,
  ChevronRight,
  Plus,
  Users,
} from 'lucide-react-native';
import { tuitionApi } from '@/lib/tuition-api';
import { useAuth } from '@/context/AuthContext';
import type { Tuition, TuitionStatus } from '@/types';

type FilterTab = 'ACTIVE' | 'PAUSED' | 'ALL';

const PAYMENT_BADGE: Record<string, { bg: string; text: string }> = {
  PAID: { bg: 'bg-emerald-100 dark:bg-emerald-950/60', text: 'text-emerald-700 dark:text-emerald-300' },
  PARTIAL: { bg: 'bg-amber-100 dark:bg-amber-950/60', text: 'text-amber-700 dark:text-amber-300' },
  OVERDUE: { bg: 'bg-rose-100 dark:bg-rose-950/60', text: 'text-rose-700 dark:text-rose-300' },
  PENDING: { bg: 'bg-slate-100 dark:bg-slate-800', text: 'text-slate-700 dark:text-slate-300' },
};

export default function DashboardScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const [filter, setFilter] = useState<FilterTab>('ACTIVE');

  const statusParam: TuitionStatus | undefined =
    filter === 'ALL' ? undefined : filter;

  const {
    data,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['tuitions', filter],
    queryFn: () => tuitionApi.list({ status: statusParam, page: 1, limit: 50 }),
  });

  const tuitions = useMemo(() => data?.data?.tuitions ?? [], [data]);

  const activeCount = useMemo(
    () => tuitions.filter((t) => t.status === 'ACTIVE').length,
    [tuitions]
  );

  const renderTuitionCard = ({ item }: { item: Tuition }) => {
    const completed = item.currentCycle?.completedDays ?? 0;
    const target = item.scheduleConfig?.targetDaysPerCycle || 12;
    const progressPct = Math.min(100, Math.round((completed / target) * 100));
    const payment = item.currentCycle?.paymentStatus ?? 'PENDING';
    const badge = PAYMENT_BADGE[payment] ?? PAYMENT_BADGE.PENDING;

    return (
      <Pressable
        onPress={() => router.push(`/tuition/${item._id}`)}
        className="mb-3 rounded-2xl border border-slate-200 bg-surface p-4 active:opacity-85 dark:border-slate-800 dark:bg-surface-dark"
      >
        <View className="flex-row items-start justify-between">
          <View className="flex-1 pr-3">
            <Text
              numberOfLines={1}
              className="text-base font-bold text-slate-900 dark:text-slate-50"
            >
              {item.title}
            </Text>
            <View className="mt-1 flex-row items-center">
              <Users size={13} color="#64748b" />
              <Text
                numberOfLines={1}
                className="ml-1.5 text-xs text-slate-500 dark:text-slate-400"
              >
                {item.students.map((s) => s.name).join(', ')}
              </Text>
            </View>
          </View>

          <View className={`rounded-full px-2.5 py-1 ${badge.bg}`}>
            <Text className={`text-[11px] font-semibold ${badge.text}`}>
              {payment}
            </Text>
          </View>
        </View>

        <View className="mt-3">
          <View className="mb-1 flex-row items-center justify-between">
            <Text className="text-xs font-medium text-slate-600 dark:text-slate-400">
              Cycle {item.currentCycle?.cycleNumber ?? 1}: {completed}/{target} classes
            </Text>
            <Text className="text-xs font-semibold text-emerald-accent dark:text-emerald-bright">
              {progressPct}%
            </Text>
          </View>
          <View className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <View
              className="h-full rounded-full bg-emerald-accent dark:bg-emerald-bright"
              style={{ width: `${progressPct}%` }}
            />
          </View>
        </View>

        <View className="mt-3 flex-row items-center justify-between border-t border-slate-100 pt-2.5 dark:border-slate-800">
          <View className="flex-row items-center">
            <Calendar size={13} color="#64748b" />
            <Text className="ml-1.5 text-xs text-slate-500 dark:text-slate-400">
              {item.scheduleConfig?.weeklyDays?.join(', ') || 'Flexible schedule'}
            </Text>
          </View>
          <View className="flex-row items-center">
            <Text className="text-xs font-semibold text-indigo-accent dark:text-indigo-bright">
              Open
            </Text>
            <ChevronRight size={14} color="#4f46e5" />
          </View>
        </View>
      </Pressable>
    );
  };

  return (
    <View className="flex-1 bg-canvas dark:bg-canvas-dark">
      {/* Header Summary + Filter Pills */}
      <View className="px-4 pb-2 pt-3">
        <View className="flex-row items-center justify-between">
          <Text className="text-sm text-slate-500 dark:text-slate-400">
            Welcome back,{' '}
            <Text className="font-semibold text-slate-900 dark:text-slate-100">
              {user?.name?.split(' ')[0] ?? 'Tutor'}
            </Text>
          </Text>

          <View className="flex-row items-center gap-2">
            <Pressable
              onPress={() => router.push('/calendar')}
              className="flex-row items-center rounded-xl border border-slate-200 bg-surface px-2.5 py-1.5 dark:border-slate-800 dark:bg-surface-dark"
            >
              <Calendar size={14} color="#4f46e5" />
              <Text className="ml-1 text-xs font-semibold text-slate-700 dark:text-slate-200">
                Calendar
              </Text>
            </Pressable>

            <Pressable
              onPress={() => router.push('/tuition/create')}
              className="flex-row items-center rounded-xl bg-emerald-accent px-2.5 py-1.5"
            >
              <Plus size={14} color="#ffffff" />
              <Text className="ml-1 text-xs font-bold text-white">New</Text>
            </Pressable>
          </View>
        </View>

        <View className="mt-3 flex-row gap-2">
          {(['ACTIVE', 'PAUSED', 'ALL'] as FilterTab[]).map((tab) => {
            const active = filter === tab;
            return (
              <Pressable
                key={tab}
                onPress={() => setFilter(tab)}
                className={`rounded-full px-3.5 py-1.5 ${
                  active
                    ? 'bg-emerald-accent'
                    : 'border border-slate-200 bg-surface dark:border-slate-800 dark:bg-surface-dark'
                }`}
              >
                <Text
                  className={`text-xs font-semibold ${
                    active ? 'text-white' : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {tab === 'ALL' ? `All (${tuitions.length})` : tab === 'ACTIVE' ? `Active (${activeCount})` : 'Paused'}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {isError && tuitions.length > 0 ? (
          <View className="mt-3 flex-row items-center justify-between rounded-xl bg-amber-50 px-3 py-2 dark:bg-amber-950/40">
            <Text className="flex-1 text-xs text-amber-800 dark:text-amber-300">
              Showing cached data. Tap retry to sync.
            </Text>
            <Pressable onPress={() => refetch()}>
              <Text className="ml-2 text-xs font-bold text-amber-900 dark:text-amber-200">
                Retry
              </Text>
            </Pressable>
          </View>
        ) : null}
      </View>

      {isLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#059669" />
          <Text className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Loading your tuitions...
          </Text>
        </View>
      ) : isError && tuitions.length === 0 ? (
        <View className="flex-1 items-center justify-center px-6">
          <AlertCircle size={36} color="#e11d48" />
          <Text className="mt-3 text-center text-base font-semibold text-slate-900 dark:text-slate-100">
            Couldn&apos;t load tuitions
          </Text>
          <Text className="mt-1 text-center text-sm text-slate-500 dark:text-slate-400">
            {error instanceof Error ? error.message : 'Please check your connection.'}
          </Text>
          <Pressable
            onPress={() => refetch()}
            className="mt-4 rounded-xl bg-emerald-accent px-5 py-2.5"
          >
            <Text className="text-sm font-semibold text-white">Retry</Text>
          </Pressable>
        </View>
      ) : (
        <FlashList
          data={tuitions}
          keyExtractor={(item) => item._id}
          renderItem={renderTuitionCard}
          contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 8, paddingBottom: 24 }}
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
                No {filter === 'ALL' ? '' : filter.toLowerCase()} tuitions yet
              </Text>
              <Text className="mt-1 text-center text-sm text-slate-500 dark:text-slate-400">
                {filter !== 'ALL'
                  ? 'Try switching to All to see your other tuitions.'
                  : 'Create a tuition on the web dashboard to start logging sessions here.'}
              </Text>
            </View>
          }
        />
      )}
    </View>
  );
}
