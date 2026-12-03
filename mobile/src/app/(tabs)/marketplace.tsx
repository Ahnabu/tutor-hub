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
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import {
  AlertCircle,
  MapPin,
  Plus,
  Search,
  ShieldAlert,
  ShieldCheck,
  ShoppingBag,
  X,
} from 'lucide-react-native';
import { marketplaceApi } from '@/lib/directory-api';
import { useAuth } from '@/context/AuthContext';
import type { MarketplacePost, TeachingMode, TrustRiskLevel } from '@/types';

type ModeFilter = 'ALL' | TeachingMode;

const TRUST_BADGE: Record<TrustRiskLevel, { bg: string; text: string }> = {
  HIGH: {
    bg: 'bg-rose-100 dark:bg-rose-950/60',
    text: 'text-rose-700 dark:text-rose-300',
  },
  MODERATE: {
    bg: 'bg-amber-100 dark:bg-amber-950/60',
    text: 'text-amber-700 dark:text-amber-300',
  },
  LOW: {
    bg: 'bg-emerald-100 dark:bg-emerald-950/60',
    text: 'text-emerald-700 dark:text-emerald-300',
  },
  NEW: {
    bg: 'bg-slate-100 dark:bg-slate-800',
    text: 'text-slate-600 dark:text-slate-300',
  },
};

export default function MarketplaceScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const isGuardian = user?.roles?.includes('GUARDIAN');

  const [modeFilter, setModeFilter] = useState<ModeFilter>('ALL');
  const [searchInput, setSearchInput] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');

  const { data, isLoading, isFetching, isError, error, refetch } = useQuery({
    queryKey: ['marketplace-posts', modeFilter, appliedSearch],
    queryFn: () =>
      marketplaceApi.listPosts({
        mode: modeFilter === 'ALL' ? undefined : modeFilter,
        search: appliedSearch || undefined,
        page: 1,
        limit: 30,
      }),
  });

  const posts = useMemo(() => data?.data?.posts ?? [], [data]);

  const renderPost = ({ item }: { item: MarketplacePost }) => {
    const postId = item._id || item.id || '';
    const info = item.studentsInfo?.[0];
    const trust = item.guardianTrust;
    const trustStyle = trust ? TRUST_BADGE[trust.riskLevel] : TRUST_BADGE.NEW;

    return (
      <Pressable
        onPress={() => router.push(`/marketplace/${postId}`)}
        className="mb-3 rounded-2xl border border-slate-200 bg-surface p-4 active:opacity-85 dark:border-slate-800 dark:bg-surface-dark"
      >
        <View className="flex-row items-start justify-between">
          <Text
            numberOfLines={2}
            className="flex-1 pr-2 text-base font-bold text-slate-900 dark:text-slate-50"
          >
            {item.title}
          </Text>
          <Text className="text-sm font-bold text-emerald-accent dark:text-emerald-bright">
            ৳{item.budgetAmount}
          </Text>
        </View>

        {info ? (
          <Text className="mt-1 text-xs font-medium text-indigo-accent dark:text-indigo-bright">
            {info.classGrade}
            {info.curriculum ? ` • ${info.curriculum}` : ''} •{' '}
            {info.subjects.join(', ')}
          </Text>
        ) : null}

        <View className="mt-2.5 flex-row items-center justify-between">
          <View className="flex-row items-center flex-1 pr-2">
            <MapPin size={13} color="#64748b" />
            <Text
              numberOfLines={1}
              className="ml-1 text-xs text-slate-500 dark:text-slate-400"
            >
              {item.location.area}, {item.location.city} ({item.location.mode.replace('_', ' ')})
            </Text>
          </View>

          {trust ? (
            <View
              className={`flex-row items-center rounded-full px-2 py-0.5 ${trustStyle.bg}`}
            >
              {trust.riskLevel === 'HIGH' ? (
                <ShieldAlert size={11} color="#e11d48" />
              ) : (
                <ShieldCheck size={11} color="#059669" />
              )}
              <Text className={`ml-1 text-[10px] font-semibold ${trustStyle.text}`}>
                {trust.label}
              </Text>
            </View>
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
            placeholder="Search area, class, subject..."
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

        <View className="mt-2.5 flex-row gap-2">
          {(['ALL', 'IN_PERSON', 'ONLINE', 'HYBRID'] as ModeFilter[]).map((m) => {
            const active = modeFilter === m;
            return (
              <Pressable
                key={m}
                onPress={() => setModeFilter(m)}
                className={`rounded-full px-3 py-1.5 ${
                  active
                    ? 'bg-emerald-accent'
                    : 'border border-slate-200 bg-surface dark:border-slate-800 dark:bg-surface-dark'
                }`}
              >
                <Text
                  className={`text-[11px] font-semibold ${
                    active ? 'text-white' : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {m === 'ALL' ? 'All' : m.replace('_', ' ')}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {isLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#059669" />
          <Text className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Loading tuition board...
          </Text>
        </View>
      ) : isError && posts.length === 0 ? (
        <View className="flex-1 items-center justify-center px-6">
          <AlertCircle size={36} color="#e11d48" />
          <Text className="mt-3 text-base font-semibold text-slate-900 dark:text-slate-100">
            Could not load marketplace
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
          data={posts}
          keyExtractor={(item) => item._id || item.id || item.title}
          renderItem={renderPost}
          contentContainerStyle={{
            paddingHorizontal: 16,
            paddingTop: 8,
            paddingBottom: isGuardian ? 88 : 24,
          }}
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
              <ShoppingBag size={40} color="#94a3b8" />
              <Text className="mt-3 text-base font-semibold text-slate-900 dark:text-slate-100">
                No open tuition posts
              </Text>
              <Text className="mt-1 text-center text-sm text-slate-500 dark:text-slate-400">
                Try adjusting your mode or search filter.
              </Text>
            </View>
          }
        />
      )}

      {isGuardian ? (
        <View className="absolute bottom-5 right-4">
          <Pressable
            onPress={() => router.push('/marketplace/create')}
            className="h-13 flex-row items-center rounded-full bg-emerald-accent px-5 py-3 shadow-lg active:opacity-90"
          >
            <Plus size={18} color="#ffffff" />
            <Text className="ml-1.5 text-sm font-bold text-white">Post Tuition</Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}
