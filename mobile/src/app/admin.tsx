import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  RefreshControl,
  ScrollView,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Ban, Check, RotateCcw, Search, ShieldCheck, X } from 'lucide-react-native';
import { ApiError } from '@/lib/api';
import {
  adminApi,
  type AdminTuitionItem,
  type AdminUserItem,
  type PendingVerificationItem,
} from '@/lib/admin-api';

type AdminTab = 'QUEUE' | 'USERS' | 'TUITIONS' | 'SETTINGS';

export default function AdminMobileScreen() {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<AdminTab>('QUEUE');
  const [userSearch, setUserSearch] = useState('');
  const [tuitionFilter, setTuitionFilter] = useState<'ALL' | 'ACTIVE' | 'PAUSED' | 'ARCHIVED'>('ALL');

  const statsQuery = useQuery({
    queryKey: ['admin-stats'],
    queryFn: () => adminApi.getStats(),
  });

  const queueQuery = useQuery({
    queryKey: ['admin-verifications'],
    queryFn: () => adminApi.getVerifications(),
    enabled: tab === 'QUEUE',
  });

  const usersQuery = useQuery({
    queryKey: ['admin-users', userSearch],
    queryFn: () => adminApi.getUsers({ search: userSearch.trim() || undefined }),
    enabled: tab === 'USERS',
  });

  const tuitionsQuery = useQuery({
    queryKey: ['admin-tuitions', tuitionFilter],
    queryFn: () => adminApi.getTuitions(tuitionFilter),
    enabled: tab === 'TUITIONS',
  });

  const configQuery = useQuery({
    queryKey: ['admin-config'],
    queryFn: () => adminApi.getConfig(),
    enabled: tab === 'SETTINGS',
  });

  const stats = statsQuery.data?.data?.stats;
  const verifications = queueQuery.data?.data?.verifications ?? [];
  const users = usersQuery.data?.data?.users ?? [];
  const tuitions = tuitionsQuery.data?.data?.tuitions ?? [];
  const config = configQuery.data?.data?.config;

  const handleReview = async (id: string, action: 'APPROVE' | 'REJECT') => {
    try {
      await adminApi.reviewVerification(
        id,
        action,
        action === 'REJECT' ? 'Documents need clearer verification.' : undefined
      );
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['admin-verifications'] }),
        queryClient.invalidateQueries({ queryKey: ['admin-stats'] }),
      ]);
    } catch (err) {
      Alert.alert('Error', err instanceof ApiError ? err.message : 'Action failed.');
    }
  };

  const handleToggleUser = async (u: AdminUserItem) => {
    const next = u.accountStatus === 'SUSPENDED' ? 'ACTIVE' : 'SUSPENDED';
    try {
      await adminApi.updateUserStatus(
        u.id,
        next,
        next === 'SUSPENDED' ? 'Suspended by administrator' : undefined
      );
      await queryClient.invalidateQueries({ queryKey: ['admin-users'] });
    } catch (err) {
      Alert.alert('Error', err instanceof ApiError ? err.message : 'Failed.');
    }
  };

  const handleTuitionStatus = async (
    id: string,
    status: 'ACTIVE' | 'PAUSED' | 'ARCHIVED'
  ) => {
    try {
      await adminApi.updateTuitionStatus(id, status);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['admin-tuitions'] }),
        queryClient.invalidateQueries({ queryKey: ['admin-stats'] }),
      ]);
    } catch (err) {
      Alert.alert('Error', err instanceof ApiError ? err.message : 'Failed.');
    }
  };

  return (
    <View className="flex-1 bg-canvas dark:bg-canvas-dark">
      {/* KPI Header */}
      {stats ? (
        <View className="flex-row gap-2 px-4 pt-3">
          <View className="flex-1 rounded-xl border border-slate-200 bg-surface p-3 dark:border-slate-800 dark:bg-surface-dark">
            <Text className="text-base font-bold text-indigo-accent dark:text-indigo-bright">
              {stats.totalUsers}
            </Text>
            <Text className="text-[10px] text-slate-500">Users</Text>
          </View>
          <View className="flex-1 rounded-xl border border-slate-200 bg-surface p-3 dark:border-slate-800 dark:bg-surface-dark">
            <Text className="text-base font-bold text-emerald-accent dark:text-emerald-bright">
              {stats.activeTuitions}/{stats.totalTuitions}
            </Text>
            <Text className="text-[10px] text-slate-500">Active Tuitions</Text>
          </View>
          <View className="flex-1 rounded-xl border border-slate-200 bg-surface p-3 dark:border-slate-800 dark:bg-surface-dark">
            <Text className="text-base font-bold text-amber-accent dark:text-amber-bright">
              {stats.pendingVerifications}
            </Text>
            <Text className="text-[10px] text-slate-500">Pending Docs</Text>
          </View>
        </View>
      ) : null}

      {/* Tabs */}
      <View className="flex-row gap-2 px-4 py-3">
        {(['QUEUE', 'USERS', 'TUITIONS', 'SETTINGS'] as AdminTab[]).map((t) => {
          const active = tab === t;
          return (
            <Pressable
              key={t}
              onPress={() => setTab(t)}
              className={`flex-1 items-center rounded-xl py-2 ${
                active
                  ? 'bg-indigo-accent'
                  : 'border border-slate-200 bg-surface dark:border-slate-800 dark:bg-surface-dark'
              }`}
            >
              <Text
                className={`text-[11px] font-bold ${
                  active ? 'text-white' : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {t}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {tab === 'QUEUE' ? (
        queueQuery.isLoading ? (
          <View className="flex-1 items-center justify-center">
            <ActivityIndicator size="large" color="#4f46e5" />
          </View>
        ) : (
          <FlashList
            data={verifications}
            keyExtractor={(item: PendingVerificationItem) => item.id}
            contentContainerStyle={{ padding: 16 }}
            refreshControl={
              <RefreshControl
                refreshing={queueQuery.isFetching && !queueQuery.isLoading}
                onRefresh={() => {
                  void queueQuery.refetch();
                }}
              />
            }
            renderItem={({ item }) => (
              <View className="mb-3 rounded-2xl border border-slate-200 bg-surface p-4 dark:border-slate-800 dark:bg-surface-dark">
                <Text className="text-sm font-bold text-slate-900 dark:text-slate-50">
                  {item.name}
                </Text>
                <Text className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {item.institution} • {item.department} ({item.verificationDocs.length} docs)
                </Text>
                <View className="mt-3 flex-row gap-2">
                  <Pressable
                    onPress={() => void handleReview(item.id, 'APPROVE')}
                    className="flex-1 flex-row items-center justify-center rounded-xl bg-emerald-accent py-2"
                  >
                    <Check size={14} color="#ffffff" />
                    <Text className="ml-1 text-xs font-bold text-white">Approve</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => void handleReview(item.id, 'REJECT')}
                    className="flex-1 flex-row items-center justify-center rounded-xl bg-rose-50 py-2 dark:bg-rose-950/40"
                  >
                    <X size={14} color="#e11d48" />
                    <Text className="ml-1 text-xs font-bold text-rose-600">Reject</Text>
                  </Pressable>
                </View>
              </View>
            )}
            ListEmptyComponent={
              <View className="mt-12 items-center">
                <ShieldCheck size={36} color="#059669" />
                <Text className="mt-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
                  Verification queue is clean
                </Text>
              </View>
            }
          />
        )
      ) : null}

      {tab === 'USERS' ? (
        <View className="flex-1">
          <View className="px-4 pb-2">
            <View className="flex-row items-center rounded-xl border border-slate-200 bg-surface px-3 dark:border-slate-800 dark:bg-surface-dark">
              <Search size={15} color="#64748b" />
              <TextInput
                className="ml-2 h-10 flex-1 text-xs text-slate-900 dark:text-slate-100"
                placeholder="Search users..."
                placeholderTextColor="#94a3b8"
                value={userSearch}
                onChangeText={setUserSearch}
              />
            </View>
          </View>
          <FlashList
            data={users}
            keyExtractor={(item: AdminUserItem) => item.id}
            contentContainerStyle={{ padding: 16 }}
            refreshControl={
              <RefreshControl
                refreshing={usersQuery.isFetching && !usersQuery.isLoading}
                onRefresh={() => {
                  void usersQuery.refetch();
                }}
              />
            }
            renderItem={({ item }) => {
              const isAdmin = item.roles.includes('ADMIN');
              const isSuspended = item.accountStatus === 'SUSPENDED';
              return (
                <View className="mb-3 flex-row items-center justify-between rounded-2xl border border-slate-200 bg-surface p-3.5 dark:border-slate-800 dark:bg-surface-dark">
                  <View className="flex-1 pr-2">
                    <Text className="text-sm font-bold text-slate-900 dark:text-slate-50">
                      {item.name}
                    </Text>
                    <Text className="text-[11px] text-slate-500">
                      {item.roles.join(', ')} • {item.accountStatus}
                    </Text>
                  </View>
                  {!isAdmin ? (
                    <Pressable
                      onPress={() => void handleToggleUser(item)}
                      className={`flex-row items-center rounded-xl px-3 py-1.5 ${
                        isSuspended
                          ? 'bg-emerald-100 dark:bg-emerald-950/60'
                          : 'bg-rose-100 dark:bg-rose-950/60'
                      }`}
                    >
                      {isSuspended ? (
                        <RotateCcw size={13} color="#059669" />
                      ) : (
                        <Ban size={13} color="#e11d48" />
                      )}
                      <Text
                        className={`ml-1 text-xs font-semibold ${
                          isSuspended ? 'text-emerald-700' : 'text-rose-700'
                        }`}
                      >
                        {isSuspended ? 'Activate' : 'Suspend'}
                      </Text>
                    </Pressable>
                  ) : null}
                </View>
              );
            }}
          />
        </View>
      ) : null}

      {tab === 'TUITIONS' ? (
        <View className="flex-1">
          <View className="flex-row gap-2 px-4 pb-2">
            {(['ALL', 'ACTIVE', 'PAUSED', 'ARCHIVED'] as const).map((st) => (
              <Pressable
                key={st}
                onPress={() => setTuitionFilter(st)}
                className={`rounded-full px-3 py-1 ${
                  tuitionFilter === st
                    ? 'bg-emerald-accent'
                    : 'border border-slate-200 bg-surface dark:border-slate-800 dark:bg-surface-dark'
                }`}
              >
                <Text
                  className={`text-[11px] font-semibold ${
                    tuitionFilter === st ? 'text-white' : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {st}
                </Text>
              </Pressable>
            ))}
          </View>
          <FlashList
            data={tuitions}
            keyExtractor={(item: AdminTuitionItem) => item.id}
            contentContainerStyle={{ padding: 16 }}
            refreshControl={
              <RefreshControl
                refreshing={tuitionsQuery.isFetching && !tuitionsQuery.isLoading}
                onRefresh={() => {
                  void tuitionsQuery.refetch();
                }}
              />
            }
            renderItem={({ item }) => (
              <View className="mb-3 rounded-2xl border border-slate-200 bg-surface p-3.5 dark:border-slate-800 dark:bg-surface-dark">
                <View className="flex-row items-center justify-between">
                  <Text className="flex-1 pr-2 text-sm font-bold text-slate-900 dark:text-slate-50">
                    {item.title}
                  </Text>
                  <Text className="text-[11px] font-semibold text-emerald-accent">
                    {item.status}
                  </Text>
                </View>
                <Text className="mt-1 text-xs text-slate-500">
                  Tutor: {item.teacher?.name || 'N/A'} • Fee: ৳{item.agreedFee || 0}
                </Text>
                <View className="mt-2.5 flex-row gap-2">
                  {item.status !== 'ACTIVE' ? (
                    <Pressable
                      onPress={() => void handleTuitionStatus(item.id, 'ACTIVE')}
                      className="rounded-lg bg-emerald-100 px-3 py-1.5 dark:bg-emerald-950/60"
                    >
                      <Text className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                        Activate
                      </Text>
                    </Pressable>
                  ) : (
                    <Pressable
                      onPress={() => void handleTuitionStatus(item.id, 'PAUSED')}
                      className="rounded-lg bg-amber-100 px-3 py-1.5 dark:bg-amber-950/60"
                    >
                      <Text className="text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                        Pause
                      </Text>
                    </Pressable>
                  )}
                  {item.status !== 'ARCHIVED' ? (
                    <Pressable
                      onPress={() => void handleTuitionStatus(item.id, 'ARCHIVED')}
                      className="rounded-lg bg-rose-100 px-3 py-1.5 dark:bg-rose-950/60"
                    >
                      <Text className="text-[11px] font-semibold text-rose-700 dark:text-rose-300">
                        Archive
                      </Text>
                    </Pressable>
                  ) : null}
                </View>
              </View>
            )}
          />
        </View>
      ) : null}

      {tab === 'SETTINGS' ? (
        <ScrollView className="flex-1 px-4">
          {config ? (
            <View className="gap-3">
              <View className="flex-row items-center justify-between rounded-2xl border border-slate-200 bg-surface p-4 dark:border-slate-800 dark:bg-surface-dark">
                <View className="flex-1 pr-3">
                  <Text className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Maintenance Mode
                  </Text>
                  <Text className="text-xs text-slate-500">
                    Display maintenance notice to public visitors
                  </Text>
                </View>
                <Switch
                  value={config.maintenanceMode}
                  onValueChange={(val) => {
                    void adminApi
                      .updateConfig({ maintenanceMode: val })
                      .then(() => queryClient.invalidateQueries({ queryKey: ['admin-config'] }));
                  }}
                  trackColor={{ true: '#4f46e5' }}
                />
              </View>

              <View className="flex-row items-center justify-between rounded-2xl border border-slate-200 bg-surface p-4 dark:border-slate-800 dark:bg-surface-dark">
                <View className="flex-1 pr-3">
                  <Text className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Require Post Moderation
                  </Text>
                  <Text className="text-xs text-slate-500">
                    Hold new marketplace posts for admin review
                  </Text>
                </View>
                <Switch
                  value={config.requireAdminApprovalForPosts}
                  onValueChange={(val) => {
                    void adminApi
                      .updateConfig({ requireAdminApprovalForPosts: val })
                      .then(() => queryClient.invalidateQueries({ queryKey: ['admin-config'] }));
                  }}
                  trackColor={{ true: '#4f46e5' }}
                />
              </View>
            </View>
          ) : (
            <ActivityIndicator size="large" color="#4f46e5" />
          )}
        </ScrollView>
      ) : null}
    </View>
  );
}
