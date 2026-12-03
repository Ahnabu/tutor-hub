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
import { Check, Inbox, X } from 'lucide-react-native';
import { ApiError } from '@/lib/api';
import { contactApi, type ContactRequestItem } from '@/lib/guardian-api';
import { useAuth } from '@/context/AuthContext';

export default function ContactsScreen() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const isTeacher = user?.roles?.includes('TEACHER');

  const query = useQuery({
    queryKey: ['contact-requests', isTeacher ? 'incoming' : 'mine'],
    queryFn: () =>
      isTeacher ? contactApi.getIncomingRequests() : contactApi.getMyRequests(),
  });

  const requests = query.data?.data?.requests ?? [];

  const handleRespond = async (id: string, action: 'APPROVE' | 'REJECT') => {
    try {
      await contactApi.respondToRequest(id, action);
      await queryClient.invalidateQueries({ queryKey: ['contact-requests'] });
    } catch (err) {
      Alert.alert(
        'Error',
        err instanceof ApiError ? err.message : 'Action failed.'
      );
    }
  };

  const renderItem = ({ item }: { item: ContactRequestItem }) => {
    const peerName = isTeacher
      ? item.guardianId?.name ?? 'Guardian'
      : item.teacherId?.name ?? 'Tutor';

    return (
      <View className="mb-3 rounded-2xl border border-slate-200 bg-surface p-4 dark:border-slate-800 dark:bg-surface-dark">
        <View className="flex-row items-center justify-between">
          <Text className="text-sm font-bold text-slate-900 dark:text-slate-50">
            {peerName}
          </Text>
          <View className="rounded-full bg-slate-100 px-2.5 py-0.5 dark:bg-elevated-dark">
            <Text className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
              {item.status}
            </Text>
          </View>
        </View>

        {item.message ? (
          <Text className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
            {item.message}
          </Text>
        ) : null}

        {isTeacher && item.status === 'PENDING' ? (
          <View className="mt-3 flex-row gap-2">
            <Pressable
              onPress={() => void handleRespond(item._id, 'APPROVE')}
              className="flex-1 flex-row items-center justify-center rounded-xl bg-emerald-accent py-2"
            >
              <Check size={14} color="#ffffff" />
              <Text className="ml-1 text-xs font-bold text-white">Approve</Text>
            </Pressable>
            <Pressable
              onPress={() => void handleRespond(item._id, 'REJECT')}
              className="flex-1 flex-row items-center justify-center rounded-xl border border-rose-200 bg-rose-50 py-2 dark:border-rose-900/60 dark:bg-rose-950/30"
            >
              <X size={14} color="#e11d48" />
              <Text className="ml-1 text-xs font-bold text-rose-600 dark:text-rose-400">
                Reject
              </Text>
            </Pressable>
          </View>
        ) : null}
      </View>
    );
  };

  if (query.isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-canvas dark:bg-canvas-dark">
        <ActivityIndicator size="large" color="#059669" />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-canvas dark:bg-canvas-dark">
      <FlashList
        data={requests}
        keyExtractor={(item) => item._id}
        renderItem={renderItem}
        contentContainerStyle={{ padding: 16 }}
        refreshControl={
          <RefreshControl
            refreshing={query.isFetching && !query.isLoading}
            onRefresh={() => {
              void query.refetch();
            }}
            tintColor="#059669"
          />
        }
        ListEmptyComponent={
          <View className="mt-16 items-center px-6">
            <Inbox size={38} color="#94a3b8" />
            <Text className="mt-3 text-base font-semibold text-slate-900 dark:text-slate-100">
              No contact requests
            </Text>
          </View>
        }
      />
    </View>
  );
}
