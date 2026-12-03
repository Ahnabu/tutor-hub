import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  Text,
  TextInput,
  View,
} from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { Image } from 'expo-image';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import {
  AlertCircle,
  GraduationCap,
  MapPin,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react-native';
import { teachersApi } from '@/lib/directory-api';
import type { PublicTeacher } from '@/types';

export default function TeachersDirectoryScreen() {
  const router = useRouter();
  const [searchInput, setSearchInput] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');

  const { data, isLoading, isFetching, isError, error, refetch } = useQuery({
    queryKey: ['public-teachers', appliedSearch],
    queryFn: () =>
      teachersApi.list({
        search: appliedSearch || undefined,
        page: 1,
        limit: 30,
      }),
  });

  const teachers = useMemo(() => data?.data?.teachers ?? [], [data]);

  const renderTeacher = ({ item }: { item: PublicTeacher }) => {
    const identifier = item.slug || item.id;
    return (
      <Pressable
        onPress={() => router.push(`/teachers/${identifier}`)}
        className="mb-3 rounded-2xl border border-slate-200 bg-surface p-4 active:opacity-85 dark:border-slate-800 dark:bg-surface-dark"
      >
        <View className="flex-row items-center">
          {item.avatarUrl ? (
            <Image
              source={{ uri: item.avatarUrl }}
              style={{ width: 48, height: 48, borderRadius: 24 }}
              contentFit="cover"
              transition={150}
            />
          ) : (
            <View className="h-12 w-12 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-950/60">
              <GraduationCap size={22} color="#059669" />
            </View>
          )}

          <View className="ml-3 flex-1">
            <View className="flex-row items-center">
              <Text
                numberOfLines={1}
                className="text-base font-bold text-slate-900 dark:text-slate-50"
              >
                {item.name}
              </Text>
              {item.isVerifiedTutor ? (
                <View className="ml-1.5 flex-row items-center rounded-full bg-emerald-100 px-2 py-0.5 dark:bg-emerald-950/60">
                  <ShieldCheck size={11} color="#059669" />
                  <Text className="ml-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                    Verified
                  </Text>
                </View>
              ) : null}
            </View>

            {item.institution ? (
              <Text
                numberOfLines={1}
                className="mt-0.5 text-xs text-slate-500 dark:text-slate-400"
              >
                {item.institution}
                {item.department ? ` • ${item.department}` : ''}
              </Text>
            ) : null}
          </View>
        </View>

        {item.subjectsOffered?.length ? (
          <View className="mt-3 flex-row flex-wrap gap-1.5">
            {item.subjectsOffered.slice(0, 4).map((subj) => (
              <View
                key={subj}
                className="rounded-lg bg-slate-100 px-2 py-1 dark:bg-elevated-dark"
              >
                <Text className="text-[11px] font-medium text-slate-700 dark:text-slate-300">
                  {subj}
                </Text>
              </View>
            ))}
          </View>
        ) : null}

        <View className="mt-3 flex-row items-center justify-between border-t border-slate-100 pt-2.5 dark:border-slate-800">
          <View className="flex-row items-center flex-1 pr-2">
            <MapPin size={13} color="#64748b" />
            <Text
              numberOfLines={1}
              className="ml-1 text-xs text-slate-500 dark:text-slate-400"
            >
              {item.preferredAreas?.join(', ') || 'Dhaka'}
            </Text>
          </View>
          {item.expectedRateRange ? (
            <Text className="text-xs font-semibold text-emerald-accent dark:text-emerald-bright">
              {item.expectedRateRange}
            </Text>
          ) : null}
        </View>
      </Pressable>
    );
  };

  return (
    <View className="flex-1 bg-canvas dark:bg-canvas-dark">
      <View className="px-4 pb-2 pt-3">
        <View className="flex-row items-center rounded-xl border border-slate-200 bg-surface px-3 dark:border-slate-800 dark:bg-surface-dark">
          <Search size={16} color="#64748b" />
          <TextInput
            className="ml-2 h-11 flex-1 text-sm text-slate-900 dark:text-slate-100"
            placeholder="Search by name, university, subject..."
            placeholderTextColor="#94a3b8"
            value={searchInput}
            onChangeText={setSearchInput}
            returnKeyType="search"
            onSubmitEditing={() => setAppliedSearch(searchInput.trim())}
          />
          {searchInput ? (
            <Pressable
              onPress={() => {
                setSearchInput('');
                setAppliedSearch('');
              }}
              hitSlop={8}
            >
              <X size={16} color="#94a3b8" />
            </Pressable>
          ) : null}
        </View>
      </View>

      {isLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#059669" />
          <Text className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Loading verified tutors...
          </Text>
        </View>
      ) : isError && teachers.length === 0 ? (
        <View className="flex-1 items-center justify-center px-6">
          <AlertCircle size={36} color="#e11d48" />
          <Text className="mt-3 text-base font-semibold text-slate-900 dark:text-slate-100">
            Could not load tutors
          </Text>
          <Text className="mt-1 text-center text-xs text-slate-500 dark:text-slate-400">
            {error instanceof Error ? error.message : 'Check your connection.'}
          </Text>
          <Pressable
            onPress={() => void refetch()}
            className="mt-4 rounded-xl bg-emerald-accent px-5 py-2.5"
          >
            <Text className="text-sm font-semibold text-white">Retry</Text>
          </Pressable>
        </View>
      ) : (
        <FlashList
          data={teachers}
          keyExtractor={(item) => item.id}
          renderItem={renderTeacher}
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
              <GraduationCap size={40} color="#94a3b8" />
              <Text className="mt-3 text-base font-semibold text-slate-900 dark:text-slate-100">
                No matching tutors found
              </Text>
              <Text className="mt-1 text-center text-sm text-slate-500 dark:text-slate-400">
                Try clearing your search filter to view all public tutors.
              </Text>
            </View>
          }
        />
      )}
    </View>
  );
}
