import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { ApiError } from '@/lib/api';
import { tuitionApi } from '@/lib/tuition-api';
import {
  createTuitionFormSchema,
  type CreateTuitionFormValues,
} from '@/schemas';
import type { WeekDay } from '@/types';

const DAYS: WeekDay[] = ['SAT', 'SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI'];

export default function CreateTuitionScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CreateTuitionFormValues>({
    resolver: zodResolver(createTuitionFormSchema) as any,
    defaultValues: {
      title: '',
      studentName: '',
      classGrade: '',
      subjectsText: '',
      billingModel: 'MONTHLY_CYCLE',
      targetDaysPerCycle: 12,
      weeklyDays: ['SAT', 'MON', 'WED'],
      monthlyFee: 6000,
      guardianName: '',
      guardianPhone: '',
    },
  });

  const onSubmit = async (values: CreateTuitionFormValues) => {
    setServerError(null);
    const subjects = values.subjectsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    try {
      await tuitionApi.create({
        title: values.title || undefined,
        students: [
          {
            name: values.studentName,
            classGrade: values.classGrade,
            subjects,
          },
        ],
        scheduleConfig: {
          billingModel: values.billingModel,
          targetDaysPerCycle: values.targetDaysPerCycle,
          weeklyDays: values.weeklyDays,
          durationMinutes: 90,
        },
        monthlyFee: values.monthlyFee,
        guardianName: values.guardianName || undefined,
        guardianPhone: values.guardianPhone,
      });

      await queryClient.invalidateQueries({ queryKey: ['tuitions'] });
      Alert.alert('Tuition Created', 'Your new tuition agreement is active.');
      router.back();
    } catch (err) {
      setServerError(
        err instanceof ApiError ? err.message : 'Could not create tuition.'
      );
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      className="flex-1 bg-canvas dark:bg-canvas-dark"
    >
      <ScrollView
        contentContainerClassName="p-4 pb-10"
        keyboardShouldPersistTaps="handled"
      >
        <View className="rounded-2xl border border-slate-200 bg-surface p-4 dark:border-slate-800 dark:bg-surface-dark">
          {serverError ? (
            <View className="mb-3 rounded-xl bg-rose-50 p-3 dark:bg-rose-950/40">
              <Text className="text-xs font-medium text-rose-700 dark:text-rose-300">
                {serverError}
              </Text>
            </View>
          ) : null}

          <Text className="mb-1 text-xs font-medium text-slate-600 dark:text-slate-300">
            Student Name
          </Text>
          <Controller
            control={control}
            name="studentName"
            render={({ field: { value, onChange, onBlur } }) => (
              <TextInput
                className="mb-3 h-11 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-elevated-dark dark:text-slate-100"
                placeholder="e.g. Ayman Rahman"
                placeholderTextColor="#94a3b8"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
              />
            )}
          />
          {errors.studentName ? (
            <Text className="mb-2 text-xs text-rose-600">{errors.studentName.message}</Text>
          ) : null}

          <Text className="mb-1 text-xs font-medium text-slate-600 dark:text-slate-300">
            Class / Grade
          </Text>
          <Controller
            control={control}
            name="classGrade"
            render={({ field: { value, onChange, onBlur } }) => (
              <TextInput
                className="mb-3 h-11 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-elevated-dark dark:text-slate-100"
                placeholder="HSC 1st Year / Class 9"
                placeholderTextColor="#94a3b8"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
              />
            )}
          />

          <Text className="mb-1 text-xs font-medium text-slate-600 dark:text-slate-300">
            Subjects (comma-separated)
          </Text>
          <Controller
            control={control}
            name="subjectsText"
            render={({ field: { value, onChange, onBlur } }) => (
              <TextInput
                className="mb-3 h-11 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-elevated-dark dark:text-slate-100"
                placeholder="Physics, Math"
                placeholderTextColor="#94a3b8"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
              />
            )}
          />

          <Text className="mb-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
            Weekly Class Days
          </Text>
          <Controller
            control={control}
            name="weeklyDays"
            render={({ field: { value, onChange } }) => (
              <View className="mb-3 flex-row flex-wrap gap-1.5">
                {DAYS.map((day) => {
                  const selected = value.includes(day);
                  return (
                    <Pressable
                      key={day}
                      onPress={() => {
                        const next = selected
                          ? value.filter((d) => d !== day)
                          : [...value, day];
                        onChange(next);
                      }}
                      className={`rounded-lg px-2.5 py-1.5 ${
                        selected
                          ? 'bg-emerald-accent'
                          : 'border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-elevated-dark'
                      }`}
                    >
                      <Text
                        className={`text-xs font-semibold ${
                          selected ? 'text-white' : 'text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {day}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            )}
          />

          <View className="mb-3 flex-row gap-3">
            <View className="flex-1">
              <Text className="mb-1 text-xs font-medium text-slate-600 dark:text-slate-300">
                Classes / Cycle
              </Text>
              <Controller
                control={control}
                name="targetDaysPerCycle"
                render={({ field: { value, onChange } }) => (
                  <TextInput
                    className="h-11 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-elevated-dark dark:text-slate-100"
                    keyboardType="numeric"
                    value={String(value)}
                    onChangeText={onChange}
                  />
                )}
              />
            </View>

            <View className="flex-1">
              <Text className="mb-1 text-xs font-medium text-slate-600 dark:text-slate-300">
                Monthly Fee (BDT)
              </Text>
              <Controller
                control={control}
                name="monthlyFee"
                render={({ field: { value, onChange } }) => (
                  <TextInput
                    className="h-11 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-elevated-dark dark:text-slate-100"
                    keyboardType="numeric"
                    value={String(value)}
                    onChangeText={onChange}
                  />
                )}
              />
            </View>
          </View>

          <Text className="mb-1 text-xs font-medium text-slate-600 dark:text-slate-300">
            Guardian Phone (BD)
          </Text>
          <Controller
            control={control}
            name="guardianPhone"
            render={({ field: { value, onChange, onBlur } }) => (
              <TextInput
                className="mb-2 h-11 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-elevated-dark dark:text-slate-100"
                keyboardType="phone-pad"
                placeholder="017XXXXXXXX"
                placeholderTextColor="#94a3b8"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
              />
            )}
          />
          {errors.guardianPhone ? (
            <Text className="mb-3 text-xs text-rose-600">
              {errors.guardianPhone.message}
            </Text>
          ) : (
            <View className="mb-3" />
          )}

          <Pressable
            onPress={() => void handleSubmit(onSubmit)()}
            disabled={isSubmitting}
            className="h-12 flex-row items-center justify-center rounded-xl bg-emerald-accent"
          >
            {isSubmitting ? (
              <ActivityIndicator color="#ffffff" />
            ) : (
              <Text className="text-sm font-bold text-white">Create Tuition</Text>
            )}
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
