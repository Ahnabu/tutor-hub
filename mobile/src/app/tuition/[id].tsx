import React from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  RefreshControl,
  Text,
  View,
} from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import {
  AlertCircle,
  BookCheck,
  Calendar,
  CreditCard,
  PauseCircle,
  PlayCircle,
  Plus,
  Share2,
} from 'lucide-react-native';
import { tuitionApi } from '@/lib/tuition-api';
import type { SessionLog } from '@/types';

export default function TuitionDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();

  const tuitionQuery = useQuery({
    queryKey: ['tuition', id],
    queryFn: () => tuitionApi.getById(id),
    enabled: !!id,
  });

  const sessionsQuery = useQuery({
    queryKey: ['sessions', id],
    queryFn: () => tuitionApi.getSessions(id, 1, 25),
    enabled: !!id,
  });

  const tuition = tuitionQuery.data?.data?.tuition;
  const sessions = sessionsQuery.data?.data?.sessions ?? [];
  const isLoading = tuitionQuery.isLoading || sessionsQuery.isLoading;
  const isError = tuitionQuery.isError && !tuition;

  const handleToggleStatus = () => {
    if (!tuition) return;
    const nextStatus = tuition.status === 'ACTIVE' ? 'PAUSED' : 'ACTIVE';
    Alert.alert(
      nextStatus === 'PAUSED' ? 'Pause Tuition' : 'Resume Tuition',
      nextStatus === 'PAUSED'
        ? 'Session logging will be paused until resumed.'
        : 'Reactivate this tuition for daily session logging?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: nextStatus === 'PAUSED' ? 'Pause' : 'Resume',
          onPress: async () => {
            await tuitionApi.updateStatus(id, nextStatus);
            await Promise.all([
              queryClient.invalidateQueries({ queryKey: ['tuition', id] }),
              queryClient.invalidateQueries({ queryKey: ['tuitions'] }),
            ]);
          },
        },
      ]
    );
  };

  const renderSessionItem = ({ item }: { item: SessionLog }) => (
    <View className="mb-3 rounded-2xl border border-slate-200 bg-surface p-4 dark:border-slate-800 dark:bg-surface-dark">
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center">
          <Calendar size={14} color="#059669" />
          <Text className="ml-1.5 text-sm font-bold text-slate-900 dark:text-slate-100">
            {item.sessionLocalDate}
          </Text>
          {item.sessionNumberInCycle ? (
            <Text className="ml-2 text-xs text-slate-500 dark:text-slate-400">
              • Class #{item.sessionNumberInCycle}
            </Text>
          ) : null}
        </View>
        <View className="rounded-full bg-slate-100 px-2.5 py-0.5 dark:bg-slate-800">
          <Text className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
            {item.sessionType}
          </Text>
        </View>
      </View>

      {item.entries.map((entry, idx) => (
        <View
          key={`${item._id}-${entry.studentId}-${idx}`}
          className="mt-2.5 border-t border-slate-100 pt-2.5 dark:border-slate-800"
        >
          <View className="flex-row items-center justify-between">
            <Text className="text-xs font-semibold text-indigo-accent dark:text-indigo-bright">
              {entry.subject}
            </Text>
            <Text className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              {entry.attendance}
            </Text>
          </View>
          {entry.topicsTaught ? (
            <Text className="mt-1 text-xs text-slate-700 dark:text-slate-300">
              Taught: {entry.topicsTaught}
            </Text>
          ) : null}
          {entry.unfinishedTopics ? (
            <Text className="mt-0.5 text-xs text-amber-700 dark:text-amber-300">
              Unfinished: {entry.unfinishedTopics}
            </Text>
          ) : null}
          {entry.homeworkAssigned ? (
            <Text className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              HW: {entry.homeworkAssigned}
            </Text>
          ) : null}
        </View>
      ))}
    </View>
  );

  if (isLoading && !tuition) {
    return (
      <View className="flex-1 items-center justify-center bg-canvas dark:bg-canvas-dark">
        <ActivityIndicator size="large" color="#059669" />
      </View>
    );
  }

  if (isError) {
    return (
      <View className="flex-1 items-center justify-center bg-canvas px-6 dark:bg-canvas-dark">
        <AlertCircle size={36} color="#e11d48" />
        <Text className="mt-3 text-base font-semibold text-slate-900 dark:text-slate-100">
          Could not load tuition
        </Text>
        <Pressable
          onPress={() => tuitionQuery.refetch()}
          className="mt-4 rounded-xl bg-emerald-accent px-5 py-2.5"
        >
          <Text className="text-sm font-semibold text-white">Retry</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-canvas dark:bg-canvas-dark">
      <Stack.Screen options={{ title: tuition?.title ?? 'Tuition Details' }} />

      <FlashList
        data={sessions}
        keyExtractor={(item) => item._id}
        renderItem={renderSessionItem}
        contentContainerStyle={{ padding: 16, paddingBottom: 96 }}
        refreshControl={
          <RefreshControl
            refreshing={tuitionQuery.isFetching || sessionsQuery.isFetching}
            onRefresh={() => {
              tuitionQuery.refetch();
              sessionsQuery.refetch();
            }}
            tintColor="#059669"
          />
        }
        ListHeaderComponent={
          tuition ? (
            <View className="mb-4">
              <View className="rounded-2xl border border-slate-200 bg-surface p-4 dark:border-slate-800 dark:bg-surface-dark">
                <Text className="text-lg font-bold text-slate-900 dark:text-slate-50">
                  {tuition.title}
                </Text>
                <Text className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Students: {tuition.students.map((s) => `${s.name} (${s.classGrade})`).join(', ')}
                </Text>

                <View className="mt-3 flex-row justify-between rounded-xl bg-slate-50 p-3 dark:bg-elevated-dark">
                  <View>
                    <Text className="text-[11px] text-slate-400">Cycle Progress</Text>
                    <Text className="mt-0.5 text-sm font-bold text-slate-900 dark:text-slate-100">
                      {tuition.currentCycle.completedDays} / {tuition.scheduleConfig.targetDaysPerCycle} classes
                    </Text>
                  </View>
                  <View className="items-end">
                    <Text className="text-[11px] text-slate-400">Monthly Fee</Text>
                    <Text className="mt-0.5 text-sm font-bold text-emerald-accent dark:text-emerald-bright">
                      ৳{tuition.currentCycle.monthlyFee} ({tuition.currentCycle.paymentStatus})
                    </Text>
                  </View>
                </View>

                {/* Quick Actions */}
                <View className="mt-3 flex-row gap-2">
                  <Pressable
                    onPress={() => router.push(`/tuition/${id}/payment`)}
                    className="flex-1 flex-row items-center justify-center rounded-xl bg-emerald-50 py-2 dark:bg-emerald-950/40"
                  >
                    <CreditCard size={14} color="#059669" />
                    <Text className="ml-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                      Payment
                    </Text>
                  </Pressable>

                  <Pressable
                    onPress={() => router.push(`/tuition/${id}/share`)}
                    className="flex-1 flex-row items-center justify-center rounded-xl bg-indigo-50 py-2 dark:bg-indigo-950/40"
                  >
                    <Share2 size={14} color="#4f46e5" />
                    <Text className="ml-1.5 text-xs font-semibold text-indigo-700 dark:text-indigo-300">
                      Share PIN
                    </Text>
                  </Pressable>

                  <Pressable
                    onPress={handleToggleStatus}
                    className="flex-1 flex-row items-center justify-center rounded-xl bg-slate-100 py-2 dark:bg-elevated-dark"
                  >
                    {tuition.status === 'ACTIVE' ? (
                      <PauseCircle size={14} color="#d97706" />
                    ) : (
                      <PlayCircle size={14} color="#059669" />
                    )}
                    <Text className="ml-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
                      {tuition.status === 'ACTIVE' ? 'Pause' : 'Resume'}
                    </Text>
                  </Pressable>
                </View>
              </View>

              <Text className="mt-5 mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                Recent Session Logs
              </Text>
            </View>
          ) : null
        }
        ListEmptyComponent={
          <View className="mt-10 items-center px-6">
            <BookCheck size={36} color="#94a3b8" />
            <Text className="mt-3 text-base font-semibold text-slate-900 dark:text-slate-100">
              No sessions logged yet
            </Text>
            <Text className="mt-1 text-center text-sm text-slate-500 dark:text-slate-400">
              Tap &ldquo;Log Session&rdquo; below to record today&apos;s topics and homework.
            </Text>
          </View>
        }
      />

      <View className="absolute bottom-5 left-4 right-4">
        <Pressable
          onPress={() => router.push(`/tuition/${id}/log-session`)}
          className="h-13 flex-row items-center justify-center rounded-2xl bg-emerald-accent py-3.5 shadow-lg active:opacity-90"
        >
          <Plus size={18} color="#ffffff" />
          <Text className="ml-2 text-base font-semibold text-white">
            Log Today&apos;s Session
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
