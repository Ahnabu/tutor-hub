import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Controller, useFieldArray, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Sparkles } from 'lucide-react-native';
import { ApiError } from '@/lib/api';
import { tuitionApi } from '@/lib/tuition-api';
import {
  createSessionFormSchema,
  type CreateSessionFormValues,
} from '@/schemas';
import type { AttendanceStatus, SessionType } from '@/types';

const SESSION_TYPES: SessionType[] = [
  'REGULAR',
  'EXTRA_CLASS',
  'MAKEUP_CLASS',
];
const ATTENDANCE_OPTIONS: AttendanceStatus[] = ['PRESENT', 'LATE', 'ABSENT'];

export default function LogSessionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [submitError, setSubmitError] = useState<string | null>(null);

  const prefillQuery = useQuery({
    queryKey: ['prefill', id],
    queryFn: () => tuitionApi.getPrefill(id),
    enabled: !!id,
  });

  const prefill = prefillQuery.data?.data;

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreateSessionFormValues>({
    resolver: zodResolver(createSessionFormSchema) as any,
    defaultValues: {
      sessionType: 'REGULAR',
      durationMinutes: 90,
      entries: [],
      guardianVisibleRemarks: '',
      teacherPrivateNotes: '',
    },
  });

  const { fields } = useFieldArray({
    control,
    name: 'entries',
  });

  useEffect(() => {
    if (!prefill?.entries?.length) return;
    reset({
      sessionType: 'REGULAR',
      durationMinutes: 90,
      entries: prefill.entries.map((entry) => ({
        studentId: entry.studentId,
        attendance: 'PRESENT',
        subject: entry.subject,
        topicsTaught: entry.nextClassPlan || entry.unfinishedTopics || '',
        unfinishedTopics: '',
        homeworkAssigned: '',
        nextClassPlan: '',
      })),
      guardianVisibleRemarks: '',
      teacherPrivateNotes: '',
    });
  }, [prefill, reset]);

  const onSubmit = async (values: CreateSessionFormValues) => {
    setSubmitError(null);
    try {
      await tuitionApi.logSession(id, values);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['tuitions'] }),
        queryClient.invalidateQueries({ queryKey: ['tuition', id] }),
        queryClient.invalidateQueries({ queryKey: ['sessions', id] }),
        queryClient.invalidateQueries({ queryKey: ['prefill', id] }),
      ]);
      router.back();
    } catch (err) {
      setSubmitError(
        err instanceof ApiError
          ? err.message
          : 'Failed to save session. Please try again.'
      );
    }
  };

  if (prefillQuery.isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-canvas dark:bg-canvas-dark">
        <ActivityIndicator size="large" color="#059669" />
        <Text className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          Loading Next-Day Memory Prefill...
        </Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      className="flex-1 bg-canvas dark:bg-canvas-dark"
    >
      <ScrollView
        contentContainerClassName="p-4 pb-10"
        keyboardShouldPersistTaps="handled"
      >
        {prefill?.lastSessionDate ? (
          <View className="mb-4 flex-row items-center rounded-xl bg-indigo-50 p-3 dark:bg-indigo-950/40">
            <Sparkles size={16} color="#4f46e5" />
            <Text className="ml-2 flex-1 text-xs text-indigo-800 dark:text-indigo-200">
              Prefilled from last class ({prefill.lastSessionDate}). Unfinished topics &amp; plans are carried forward.
            </Text>
          </View>
        ) : null}

        {submitError ? (
          <View className="mb-4 rounded-xl bg-rose-50 p-3 dark:bg-rose-950/40">
            <Text className="text-sm font-medium text-rose-700 dark:text-rose-300">
              {submitError}
            </Text>
          </View>
        ) : null}

        {/* Session Type */}
        <Text className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
          Session Type
        </Text>
        <Controller
          control={control}
          name="sessionType"
          render={({ field: { value, onChange } }) => (
            <View className="mb-4 flex-row gap-2">
              {SESSION_TYPES.map((type) => {
                const selected = value === type;
                return (
                  <Pressable
                    key={type}
                    onPress={() => onChange(type)}
                    className={`flex-1 items-center rounded-xl py-2.5 ${
                      selected
                        ? 'bg-emerald-accent'
                        : 'border border-slate-200 bg-surface dark:border-slate-800 dark:bg-surface-dark'
                    }`}
                  >
                    <Text
                      className={`text-xs font-semibold ${
                        selected ? 'text-white' : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {type.replace('_', ' ')}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          )}
        />

        {/* Student Entries */}
        {fields.map((field, index) => {
          const studentName =
            prefill?.entries?.[index]?.studentName ?? `Student ${index + 1}`;
          const prevHomework = prefill?.entries?.[index]?.homeworkAssigned;

          return (
            <View
              key={field.id}
              className="mb-4 rounded-2xl border border-slate-200 bg-surface p-4 dark:border-slate-800 dark:bg-surface-dark"
            >
              <Text className="text-base font-bold text-slate-900 dark:text-slate-50">
                {studentName}
              </Text>
              {prevHomework ? (
                <Text className="mt-1 text-xs text-amber-700 dark:text-amber-300">
                  Prev HW: {prevHomework}
                </Text>
              ) : null}

              {/* Attendance */}
              <Text className="mb-1.5 mt-3 text-xs font-medium text-slate-500 dark:text-slate-400">
                Attendance
              </Text>
              <Controller
                control={control}
                name={`entries.${index}.attendance`}
                render={({ field: { value, onChange } }) => (
                  <View className="mb-3 flex-row gap-2">
                    {ATTENDANCE_OPTIONS.map((status) => {
                      const active = value === status;
                      return (
                        <Pressable
                          key={status}
                          onPress={() => onChange(status)}
                          className={`flex-1 items-center rounded-lg py-2 ${
                            active
                              ? 'bg-indigo-accent'
                              : 'bg-slate-100 dark:bg-elevated-dark'
                          }`}
                        >
                          <Text
                            className={`text-xs font-semibold ${
                              active ? 'text-white' : 'text-slate-600 dark:text-slate-300'
                            }`}
                          >
                            {status}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                )}
              />

              {/* Subject */}
              <Text className="mb-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                Subject
              </Text>
              <Controller
                control={control}
                name={`entries.${index}.subject`}
                render={({ field: { value, onChange, onBlur } }) => (
                  <TextInput
                    className="mb-3 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-elevated-dark dark:text-slate-100"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    placeholder="e.g. Physics"
                    placeholderTextColor="#94a3b8"
                  />
                )}
              />

              {/* Topics Taught */}
              <Text className="mb-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                Topics Taught / Syllabus Covered
              </Text>
              <Controller
                control={control}
                name={`entries.${index}.topicsTaught`}
                render={({ field: { value, onChange, onBlur } }) => (
                  <TextInput
                    className="mb-3 min-h-[70px] rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-elevated-dark dark:text-slate-100"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    multiline
                    textAlignVertical="top"
                    placeholder="Chapter 4: Newton's Laws..."
                    placeholderTextColor="#94a3b8"
                  />
                )}
              />

              {/* Unfinished Topics */}
              <Text className="mb-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                Unfinished Topics (Carried to Next Class)
              </Text>
              <Controller
                control={control}
                name={`entries.${index}.unfinishedTopics`}
                render={({ field: { value, onChange, onBlur } }) => (
                  <TextInput
                    className="mb-3 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-elevated-dark dark:text-slate-100"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    placeholder="Optional"
                    placeholderTextColor="#94a3b8"
                  />
                )}
              />

              {/* Homework Assigned */}
              <Text className="mb-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                Homework Assigned
              </Text>
              <Controller
                control={control}
                name={`entries.${index}.homeworkAssigned`}
                render={({ field: { value, onChange, onBlur } }) => (
                  <TextInput
                    className="mb-3 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-elevated-dark dark:text-slate-100"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    placeholder="Solve exercises 1-10"
                    placeholderTextColor="#94a3b8"
                  />
                )}
              />

              {/* Next Class Plan */}
              <Text className="mb-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                Next Class Plan
              </Text>
              <Controller
                control={control}
                name={`entries.${index}.nextClassPlan`}
                render={({ field: { value, onChange, onBlur } }) => (
                  <TextInput
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-elevated-dark dark:text-slate-100"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    placeholder="Quiz on Chapter 4"
                    placeholderTextColor="#94a3b8"
                  />
                )}
              />
            </View>
          );
        })}

        {/* Guardian Remarks */}
        <View className="mb-6 rounded-2xl border border-slate-200 bg-surface p-4 dark:border-slate-800 dark:bg-surface-dark">
          <Text className="mb-1 text-xs font-medium text-slate-500 dark:text-slate-400">
            Guardian-Visible Remarks (Optional)
          </Text>
          <Controller
            control={control}
            name="guardianVisibleRemarks"
            render={({ field: { value, onChange, onBlur } }) => (
              <TextInput
                className="min-h-[60px] rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-elevated-dark dark:text-slate-100"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                multiline
                textAlignVertical="top"
                placeholder="Great focus today!"
                placeholderTextColor="#94a3b8"
              />
            )}
          />
        </View>

        {errors.entries ? (
          <Text className="mb-3 text-xs text-rose-600 dark:text-rose-400">
            Please check all student session fields.
          </Text>
        ) : null}

        <Pressable
          onPress={() => void handleSubmit(onSubmit)()}
          disabled={isSubmitting || fields.length === 0}
          className="h-12 flex-row items-center justify-center rounded-xl bg-emerald-accent active:opacity-90 disabled:opacity-60"
        >
          {isSubmitting ? (
            <ActivityIndicator color="#ffffff" />
          ) : (
            <Text className="text-base font-semibold text-white">
              Save Session Log
            </Text>
          )}
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
