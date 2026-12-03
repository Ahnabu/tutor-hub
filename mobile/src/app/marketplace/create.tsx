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
import { marketplaceApi } from '@/lib/directory-api';
import {
  createMarketplacePostSchema,
  type CreateMarketplacePostFormValues,
} from '@/schemas';
import type { TeachingMode } from '@/types';

const MODES: TeachingMode[] = ['IN_PERSON', 'ONLINE', 'HYBRID'];

export default function CreateMarketplacePostScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CreateMarketplacePostFormValues>({
    resolver: zodResolver(createMarketplacePostSchema) as any,
    defaultValues: {
      title: '',
      description: '',
      classGrade: '',
      curriculum: '',
      subjectsText: '',
      area: '',
      city: 'Dhaka',
      mode: 'IN_PERSON',
      daysPerWeek: 3,
      budgetAmount: 6000,
      genderPreference: 'ANY',
    },
  });

  const onSubmit = async (values: CreateMarketplacePostFormValues) => {
    setServerError(null);
    const subjects = values.subjectsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    if (subjects.length === 0) {
      setServerError('Enter at least one subject.');
      return;
    }

    try {
      await marketplaceApi.createPost({
        title: values.title,
        description: values.description,
        classGrade: values.classGrade,
        curriculum: values.curriculum || undefined,
        subjects,
        area: values.area,
        city: values.city,
        mode: values.mode,
        daysPerWeek: values.daysPerWeek,
        budgetAmount: values.budgetAmount,
        genderPreference: values.genderPreference,
      });

      await queryClient.invalidateQueries({ queryKey: ['marketplace-posts'] });
      Alert.alert('Post Published', 'Your tuition requirement is now live.');
      router.back();
    } catch (err) {
      setServerError(
        err instanceof ApiError ? err.message : 'Failed to create post.'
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
            Post Title
          </Text>
          <Controller
            control={control}
            name="title"
            render={({ field: { value, onChange, onBlur } }) => (
              <TextInput
                className="mb-3 h-11 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-elevated-dark dark:text-slate-100"
                placeholder="Need HSC Physics & Math Tutor in Dhanmondi"
                placeholderTextColor="#94a3b8"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
              />
            )}
          />
          {errors.title ? (
            <Text className="mb-2 text-xs text-rose-600">{errors.title.message}</Text>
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
                placeholder="HSC 1st Year / Class 9 / O-Level"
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
                placeholder="Physics, Higher Math"
                placeholderTextColor="#94a3b8"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
              />
            )}
          />

          <Text className="mb-1 text-xs font-medium text-slate-600 dark:text-slate-300">
            Area
          </Text>
          <Controller
            control={control}
            name="area"
            render={({ field: { value, onChange, onBlur } }) => (
              <TextInput
                className="mb-3 h-11 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-elevated-dark dark:text-slate-100"
                placeholder="Dhanmondi / Uttara / Mirpur"
                placeholderTextColor="#94a3b8"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
              />
            )}
          />

          <Text className="mb-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
            Teaching Mode
          </Text>
          <Controller
            control={control}
            name="mode"
            render={({ field: { value, onChange } }) => (
              <View className="mb-3 flex-row gap-2">
                {MODES.map((m) => {
                  const active = value === m;
                  return (
                    <Pressable
                      key={m}
                      onPress={() => onChange(m)}
                      className={`flex-1 items-center rounded-xl py-2 ${
                        active
                          ? 'bg-emerald-accent'
                          : 'border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-elevated-dark'
                      }`}
                    >
                      <Text
                        className={`text-xs font-semibold ${
                          active ? 'text-white' : 'text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {m.replace('_', ' ')}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            )}
          />

          <Text className="mb-1 text-xs font-medium text-slate-600 dark:text-slate-300">
            Monthly Budget (BDT)
          </Text>
          <Controller
            control={control}
            name="budgetAmount"
            render={({ field: { value, onChange, onBlur } }) => (
              <TextInput
                className="mb-3 h-11 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-elevated-dark dark:text-slate-100"
                keyboardType="numeric"
                value={String(value)}
                onChangeText={onChange}
                onBlur={onBlur}
              />
            )}
          />

          <Text className="mb-1 text-xs font-medium text-slate-600 dark:text-slate-300">
            Description
          </Text>
          <Controller
            control={control}
            name="description"
            render={({ field: { value, onChange, onBlur } }) => (
              <TextInput
                className="mb-4 min-h-[85px] rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-elevated-dark dark:text-slate-100"
                multiline
                textAlignVertical="top"
                placeholder="Preferred university, schedule, student background..."
                placeholderTextColor="#94a3b8"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
              />
            )}
          />

          <Pressable
            onPress={() => void handleSubmit(onSubmit)()}
            disabled={isSubmitting}
            className="h-12 flex-row items-center justify-center rounded-xl bg-emerald-accent"
          >
            {isSubmitting ? (
              <ActivityIndicator color="#ffffff" />
            ) : (
              <Text className="text-sm font-bold text-white">Publish Requirement</Text>
            )}
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
