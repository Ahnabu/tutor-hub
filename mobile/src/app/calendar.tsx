import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  RefreshControl,
  Text,
  TextInput,
  View,
} from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Bell, Calendar, Plus, Trash2, X } from 'lucide-react-native';
import { ApiError } from '@/lib/api';
import { calendarApi } from '@/lib/calendar-api';
import {
  createCalendarEventFormSchema,
  type CreateCalendarEventFormValues,
} from '@/schemas';
import type { CalendarEventItem } from '@/types';

function formatYMD(d: Date): string {
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-');
}

export default function TeacherCalendarScreen() {
  const queryClient = useQueryClient();
  const [showAdd, setShowAdd] = useState(false);

  const { from, to } = useMemo(() => {
    const start = new Date();
    const end = new Date();
    end.setDate(start.getDate() + 7);
    return { from: formatYMD(start), to: formatYMD(end) };
  }, []);

  const feedQuery = useQuery({
    queryKey: ['calendar-feed', from, to],
    queryFn: () => calendarApi.getFeed(from, to),
  });

  const remindersQuery = useQuery({
    queryKey: ['calendar-reminders'],
    queryFn: () => calendarApi.getReminders(),
  });

  const events = useMemo(() => feedQuery.data?.data?.events ?? [], [feedQuery.data]);
  const unreadCount = remindersQuery.data?.data?.unreadCount ?? 0;

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreateCalendarEventFormValues>({
    resolver: zodResolver(createCalendarEventFormSchema) as any,
    defaultValues: {
      title: '',
      type: 'TASK',
      localDate: from,
      startTime: '17:00',
      endTime: '18:00',
      teacherNotes: '',
    },
  });

  const onCreate = async (values: CreateCalendarEventFormValues) => {
    try {
      await calendarApi.createEvent(values);
      await queryClient.invalidateQueries({ queryKey: ['calendar-feed'] });
      reset();
      setShowAdd(false);
    } catch (err) {
      Alert.alert(
        'Error',
        err instanceof ApiError ? err.message : 'Could not create event.'
      );
    }
  };

  const handleDelete = (eventId?: string) => {
    if (!eventId) return;
    Alert.alert('Delete Event', 'Remove this event from your calendar?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await calendarApi.deleteEvent(eventId);
            await queryClient.invalidateQueries({ queryKey: ['calendar-feed'] });
          } catch (err) {
            Alert.alert(
              'Error',
              err instanceof ApiError ? err.message : 'Could not delete event.'
            );
          }
        },
      },
    ]);
  };

  const renderEvent = ({ item }: { item: CalendarEventItem }) => {
    const itemId = item._id || item.id;
    return (
      <View className="mb-3 rounded-2xl border border-slate-200 bg-surface p-4 dark:border-slate-800 dark:bg-surface-dark">
        <View className="flex-row items-start justify-between">
          <View className="flex-1 pr-2">
            <Text className="text-sm font-bold text-slate-900 dark:text-slate-50">
              {item.title}
            </Text>
            <Text className="mt-1 text-xs text-emerald-accent dark:text-emerald-bright">
              {item.localDate} • {item.startTime} – {item.endTime}
            </Text>
          </View>
          <View className="flex-row items-center gap-2">
            <View className="rounded-full bg-slate-100 px-2.5 py-0.5 dark:bg-elevated-dark">
              <Text className="text-[10px] font-semibold text-slate-600 dark:text-slate-300">
                {item.type}
              </Text>
            </View>
            {itemId && item.type !== 'TUITION_CLASS' ? (
              <Pressable onPress={() => handleDelete(itemId)} hitSlop={8}>
                <Trash2 size={15} color="#e11d48" />
              </Pressable>
            ) : null}
          </View>
        </View>
        {item.teacherNotes ? (
          <Text className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            {item.teacherNotes}
          </Text>
        ) : null}
      </View>
    );
  };

  return (
    <View className="flex-1 bg-canvas dark:bg-canvas-dark">
      {/* Top Bar */}
      <View className="flex-row items-center justify-between px-4 pb-2 pt-3">
        <View className="flex-row items-center">
          <Bell size={15} color="#d97706" />
          <Text className="ml-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
            {unreadCount} unread reminder{unreadCount === 1 ? '' : 's'}
          </Text>
        </View>

        <Pressable
          onPress={() => setShowAdd((p) => !p)}
          className="flex-row items-center rounded-xl bg-emerald-accent px-3 py-1.5"
        >
          {showAdd ? (
            <X size={14} color="#ffffff" />
          ) : (
            <Plus size={14} color="#ffffff" />
          )}
          <Text className="ml-1 text-xs font-bold text-white">
            {showAdd ? 'Close' : 'Add Event'}
          </Text>
        </Pressable>
      </View>

      {showAdd ? (
        <View className="mx-4 mb-3 rounded-2xl border border-slate-200 bg-surface p-4 dark:border-slate-800 dark:bg-surface-dark">
          <Controller
            control={control}
            name="title"
            render={({ field: { value, onChange } }) => (
              <TextInput
                className="mb-2 h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-elevated-dark dark:text-slate-100"
                placeholder="Event title (e.g. Prep Physics quiz)"
                placeholderTextColor="#94a3b8"
                value={value}
                onChangeText={onChange}
              />
            )}
          />
          {errors.title ? (
            <Text className="mb-2 text-xs text-rose-600">{errors.title.message}</Text>
          ) : null}

          <View className="mb-3 flex-row gap-2">
            <Controller
              control={control}
              name="localDate"
              render={({ field: { value, onChange } }) => (
                <TextInput
                  className="h-10 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-slate-900 dark:border-slate-700 dark:bg-elevated-dark dark:text-slate-100"
                  placeholder="YYYY-MM-DD"
                  value={value}
                  onChangeText={onChange}
                />
              )}
            />
            <Controller
              control={control}
              name="startTime"
              render={({ field: { value, onChange } }) => (
                <TextInput
                  className="h-10 w-20 rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-center text-xs text-slate-900 dark:border-slate-700 dark:bg-elevated-dark dark:text-slate-100"
                  placeholder="17:00"
                  value={value}
                  onChangeText={onChange}
                />
              )}
            />
            <Controller
              control={control}
              name="endTime"
              render={({ field: { value, onChange } }) => (
                <TextInput
                  className="h-10 w-20 rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-center text-xs text-slate-900 dark:border-slate-700 dark:bg-elevated-dark dark:text-slate-100"
                  placeholder="18:00"
                  value={value}
                  onChangeText={onChange}
                />
              )}
            />
          </View>

          <Pressable
            onPress={() => void handleSubmit(onCreate)()}
            disabled={isSubmitting}
            className="h-10 items-center justify-center rounded-xl bg-indigo-accent"
          >
            {isSubmitting ? (
              <ActivityIndicator color="#ffffff" />
            ) : (
              <Text className="text-xs font-bold text-white">Save Event</Text>
            )}
          </Pressable>
        </View>
      ) : null}

      {feedQuery.isLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#059669" />
        </View>
      ) : (
        <FlashList
          data={events}
          keyExtractor={(item, idx) => item._id || item.id || `${item.localDate}-${idx}`}
          renderItem={renderEvent}
          contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 6, paddingBottom: 24 }}
          refreshControl={
            <RefreshControl
              refreshing={feedQuery.isFetching && !feedQuery.isLoading}
              onRefresh={() => {
                void feedQuery.refetch();
                void remindersQuery.refetch();
              }}
              tintColor="#059669"
            />
          }
          ListEmptyComponent={
            <View className="mt-16 items-center px-6">
              <Calendar size={38} color="#94a3b8" />
              <Text className="mt-3 text-base font-semibold text-slate-900 dark:text-slate-100">
                No upcoming events (Next 7 days)
              </Text>
              <Text className="mt-1 text-center text-xs text-slate-500 dark:text-slate-400">
                Tap &ldquo;Add Event&rdquo; above to schedule a task or reminder.
              </Text>
            </View>
          }
        />
      )}
    </View>
  );
}
