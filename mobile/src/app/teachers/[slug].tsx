import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import { useQuery } from '@tanstack/react-query';
import { Stack, useLocalSearchParams } from 'expo-router';
import {
  AlertCircle,
  BookOpen,
  GraduationCap,
  MapPin,
  ShieldCheck,
} from 'lucide-react-native';
import { teachersApi } from '@/lib/directory-api';

export default function TeacherResumeScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['public-teacher', slug],
    queryFn: () => teachersApi.getByIdentifier(slug),
    enabled: !!slug,
  });

  const teacher = data?.data?.teacher;

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-canvas dark:bg-canvas-dark">
        <ActivityIndicator size="large" color="#059669" />
      </View>
    );
  }

  if (isError || !teacher) {
    return (
      <View className="flex-1 items-center justify-center bg-canvas px-6 dark:bg-canvas-dark">
        <AlertCircle size={36} color="#e11d48" />
        <Text className="mt-3 text-base font-semibold text-slate-900 dark:text-slate-100">
          Tutor profile unavailable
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
    <ScrollView
      className="flex-1 bg-canvas dark:bg-canvas-dark"
      contentContainerClassName="p-4 pb-10"
    >
      <Stack.Screen options={{ title: teacher.name }} />

      {/* Header Card */}
      <View className="items-center rounded-2xl border border-slate-200 bg-surface p-5 dark:border-slate-800 dark:bg-surface-dark">
        {teacher.avatarUrl ? (
          <Image
            source={{ uri: teacher.avatarUrl }}
            style={{ width: 80, height: 80, borderRadius: 40 }}
            contentFit="cover"
            transition={200}
          />
        ) : (
          <View className="h-20 w-20 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-950/60">
            <GraduationCap size={36} color="#059669" />
          </View>
        )}

        <Text className="mt-3 text-xl font-bold text-slate-900 dark:text-slate-50">
          {teacher.name}
        </Text>

        {teacher.institution ? (
          <Text className="mt-1 text-center text-xs text-slate-500 dark:text-slate-400">
            {teacher.institution}
            {teacher.department ? ` • ${teacher.department}` : ''}
            {teacher.batchOrYear ? ` (${teacher.batchOrYear})` : ''}
          </Text>
        ) : null}

        {teacher.isVerifiedTutor ? (
          <View className="mt-2 flex-row items-center rounded-full bg-emerald-100 px-3 py-1 dark:bg-emerald-950/60">
            <ShieldCheck size={14} color="#059669" />
            <Text className="ml-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
              Verified Tutor (NID + University ID)
            </Text>
          </View>
        ) : null}

        {teacher.bio ? (
          <Text className="mt-3 text-center text-xs leading-5 text-slate-600 dark:text-slate-300">
            {teacher.bio}
          </Text>
        ) : null}
      </View>

      {/* Verified Track Record */}
      <View className="mt-4 flex-row gap-2.5">
        <View className="flex-1 rounded-2xl border border-slate-200 bg-surface p-3.5 dark:border-slate-800 dark:bg-surface-dark">
          <Text className="text-lg font-bold text-emerald-accent dark:text-emerald-bright">
            {teacher.trackRecord.activeTuitionsCount}
          </Text>
          <Text className="text-[11px] text-slate-500 dark:text-slate-400">
            Active Tuitions
          </Text>
        </View>
        <View className="flex-1 rounded-2xl border border-slate-200 bg-surface p-3.5 dark:border-slate-800 dark:bg-surface-dark">
          <Text className="text-lg font-bold text-indigo-accent dark:text-indigo-bright">
            {teacher.trackRecord.totalSessionsLogged}
          </Text>
          <Text className="text-[11px] text-slate-500 dark:text-slate-400">
            Sessions Logged
          </Text>
        </View>
        <View className="flex-1 rounded-2xl border border-slate-200 bg-surface p-3.5 dark:border-slate-800 dark:bg-surface-dark">
          <Text className="text-lg font-bold text-amber-accent dark:text-amber-bright">
            {teacher.trackRecord.totalCyclesCompleted}
          </Text>
          <Text className="text-[11px] text-slate-500 dark:text-slate-400">
            Cycles Closed
          </Text>
        </View>
      </View>

      {/* Subjects & Areas */}
      <View className="mt-4 rounded-2xl border border-slate-200 bg-surface p-4 dark:border-slate-800 dark:bg-surface-dark">
        <Text className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
          Subjects Offered
        </Text>
        <View className="flex-row flex-wrap gap-1.5">
          {teacher.subjectsOffered.map((subj) => (
            <View
              key={subj}
              className="rounded-lg bg-slate-100 px-2.5 py-1 dark:bg-elevated-dark"
            >
              <Text className="text-xs font-medium text-slate-700 dark:text-slate-300">
                {subj}
              </Text>
            </View>
          ))}
        </View>

        <View className="mt-4 flex-row items-center">
          <MapPin size={14} color="#64748b" />
          <Text className="ml-1.5 text-xs text-slate-600 dark:text-slate-300">
            Areas: {teacher.preferredAreas.join(', ') || 'Dhaka'}
          </Text>
        </View>
        {teacher.expectedRateRange ? (
          <Text className="mt-1.5 text-xs font-semibold text-emerald-accent dark:text-emerald-bright">
            Expected Fee: {teacher.expectedRateRange}
          </Text>
        ) : null}
      </View>

      {/* Anonymized Tuitions Portfolio */}
      {teacher.anonymizedTuitions?.length ? (
        <View className="mt-4">
          <Text className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Anonymized Tuitions Portfolio
          </Text>
          {teacher.anonymizedTuitions.map((t) => (
            <View
              key={t.id}
              className="mb-2.5 rounded-2xl border border-slate-200 bg-surface p-3.5 dark:border-slate-800 dark:bg-surface-dark"
            >
              <View className="flex-row items-center justify-between">
                <View className="flex-row items-center">
                  <BookOpen size={14} color="#059669" />
                  <Text className="ml-1.5 text-xs font-bold text-slate-900 dark:text-slate-100">
                    {t.classGrades.join(', ')}
                  </Text>
                </View>
                <Text className="text-[11px] font-semibold text-emerald-accent dark:text-emerald-bright">
                  {t.status} • Cycle {t.cycleNumber}
                </Text>
              </View>
              <Text className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {t.subjects.join(', ')} ({t.completedDays}/{t.targetDaysPerCycle} classes)
              </Text>
            </View>
          ))}
        </View>
      ) : null}
    </ScrollView>
  );
}
