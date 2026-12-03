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
import { useQuery } from '@tanstack/react-query';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { AlertCircle, MapPin, ShieldCheck } from 'lucide-react-native';
import { ApiError } from '@/lib/api';
import { marketplaceApi } from '@/lib/directory-api';
import { useAuth } from '@/context/AuthContext';
import {
  applyMarketplaceSchema,
  type ApplyMarketplaceFormValues,
} from '@/schemas';

export default function MarketplaceDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { isAuthenticated, user } = useAuth();
  const [applyError, setApplyError] = useState<string | null>(null);
  const [applied, setApplied] = useState(false);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['marketplace-post', id],
    queryFn: () => marketplaceApi.getPostById(id),
    enabled: !!id,
  });

  const post = data?.data?.post;
  const isTeacher = user?.roles?.includes('TEACHER');

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ApplyMarketplaceFormValues>({
    resolver: zodResolver(applyMarketplaceSchema),
    defaultValues: { message: '' },
  });

  const onApply = async (values: ApplyMarketplaceFormValues) => {
    setApplyError(null);
    try {
      await marketplaceApi.applyToPost(id, values.message);
      setApplied(true);
      Alert.alert(
        'Application Sent',
        'The guardian will review your profile and pitch.'
      );
    } catch (err) {
      setApplyError(
        err instanceof ApiError ? err.message : 'Could not submit application.'
      );
    }
  };

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-canvas dark:bg-canvas-dark">
        <ActivityIndicator size="large" color="#059669" />
      </View>
    );
  }

  if (isError || !post) {
    return (
      <View className="flex-1 items-center justify-center bg-canvas px-6 dark:bg-canvas-dark">
        <AlertCircle size={36} color="#e11d48" />
        <Text className="mt-3 text-base font-semibold text-slate-900 dark:text-slate-100">
          Tuition post not found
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

  const info = post.studentsInfo?.[0];

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      className="flex-1 bg-canvas dark:bg-canvas-dark"
    >
      <Stack.Screen options={{ title: 'Tuition Requirement' }} />

      <ScrollView
        contentContainerClassName="p-4 pb-10"
        keyboardShouldPersistTaps="handled"
      >
        <View className="rounded-2xl border border-slate-200 bg-surface p-4 dark:border-slate-800 dark:bg-surface-dark">
          <Text className="text-lg font-bold text-slate-900 dark:text-slate-50">
            {post.title}
          </Text>
          <Text className="mt-1 text-base font-bold text-emerald-accent dark:text-emerald-bright">
            ৳{post.budgetAmount} / month
          </Text>

          {info ? (
            <Text className="mt-2 text-xs font-semibold text-indigo-accent dark:text-indigo-bright">
              {info.classGrade}
              {info.curriculum ? ` (${info.curriculum})` : ''} •{' '}
              {info.subjects.join(', ')}
            </Text>
          ) : null}

          <View className="mt-2 flex-row items-center">
            <MapPin size={14} color="#64748b" />
            <Text className="ml-1.5 text-xs text-slate-500 dark:text-slate-400">
              {post.location.area}, {post.location.city} •{' '}
              {post.location.mode.replace('_', ' ')}
            </Text>
          </View>

          {post.daysPerWeek ? (
            <Text className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Schedule: {post.daysPerWeek} days/week • Tutor preference:{' '}
              {post.genderPreference}
            </Text>
          ) : null}

          <Text className="mt-4 text-sm leading-5 text-slate-700 dark:text-slate-300">
            {post.description}
          </Text>

          {post.guardianTrust ? (
            <View className="mt-4 flex-row items-center rounded-xl bg-slate-50 p-3 dark:bg-elevated-dark">
              <ShieldCheck size={16} color="#059669" />
              <Text className="ml-2 flex-1 text-xs text-slate-600 dark:text-slate-300">
                Guardian Trust: <Text className="font-bold">{post.guardianTrust.label}</Text> ({post.guardianTrust.activeTutorsCount} active, {post.guardianTrust.endedTutorsCount} ended)
              </Text>
            </View>
          ) : null}
        </View>

        {/* Application Section */}
        <View className="mt-4 rounded-2xl border border-slate-200 bg-surface p-4 dark:border-slate-800 dark:bg-surface-dark">
          {!isAuthenticated ? (
            <>
              <Text className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Interested in this tuition?
              </Text>
              <Text className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Sign in with your Tutor account to apply directly with zero agency fees.
              </Text>
              <Pressable
                onPress={() => router.push('/login')}
                className="mt-3 h-11 items-center justify-center rounded-xl bg-emerald-accent"
              >
                <Text className="text-sm font-bold text-white">Sign In to Apply</Text>
              </Pressable>
            </>
          ) : !isTeacher ? (
            <Text className="text-xs text-slate-500 dark:text-slate-400">
              Only Tutor accounts can apply to marketplace posts.
            </Text>
          ) : applied ? (
            <Text className="text-sm font-semibold text-emerald-accent dark:text-emerald-bright">
              Your application has been submitted.
            </Text>
          ) : (
            <>
              <Text className="mb-2 text-sm font-bold text-slate-900 dark:text-slate-100">
                Apply to Teach
              </Text>
              {applyError ? (
                <View className="mb-3 rounded-xl bg-rose-50 p-3 dark:bg-rose-950/40">
                  <Text className="text-xs font-medium text-rose-700 dark:text-rose-300">
                    {applyError}
                  </Text>
                </View>
              ) : null}

              <Controller
                control={control}
                name="message"
                render={({ field: { value, onChange, onBlur } }) => (
                  <TextInput
                    className="mb-2 min-h-[90px] rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-elevated-dark dark:text-slate-100"
                    multiline
                    textAlignVertical="top"
                    placeholder="Introduce your university, teaching experience, and availability..."
                    placeholderTextColor="#94a3b8"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                  />
                )}
              />
              {errors.message ? (
                <Text className="mb-2 text-xs text-rose-600">
                  {errors.message.message}
                </Text>
              ) : null}

              <Pressable
                onPress={() => void handleSubmit(onApply)()}
                disabled={isSubmitting}
                className="mt-1 h-12 flex-row items-center justify-center rounded-xl bg-emerald-accent"
              >
                {isSubmitting ? (
                  <ActivityIndicator color="#ffffff" />
                ) : (
                  <Text className="text-sm font-bold text-white">
                    Submit Application
                  </Text>
                )}
              </Pressable>
            </>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
