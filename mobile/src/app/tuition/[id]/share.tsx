import React, { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Share,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useLocalSearchParams } from 'expo-router';
import { Share2 } from 'lucide-react-native';
import { ApiError } from '@/lib/api';
import { tuitionApi } from '@/lib/tuition-api';
import { shareTokenFormSchema, type ShareTokenFormValues } from '@/schemas';

export default function ShareTuitionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [serverError, setServerError] = useState<string | null>(null);
  const [shareToken, setShareToken] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<ShareTokenFormValues>({
    resolver: zodResolver(shareTokenFormSchema),
    defaultValues: { accessPin: '' },
  });

  const onSubmit = async (values: ShareTokenFormValues) => {
    setServerError(null);
    try {
      const res = await tuitionApi.generateShareToken(id, values.accessPin);
      setShareToken(res.data.shareToken);
    } catch (err) {
      setServerError(
        err instanceof ApiError ? err.message : 'Failed to generate share link.'
      );
    }
  };

  const handleNativeShare = async () => {
    if (!shareToken) return;
    const pin = getValues('accessPin');
    const url = `https://tutor-hub-khaki.vercel.app/guardian/view/${shareToken}`;
    await Share.share({
      message: `TutorHub Progress Link:\n${url}\n\nAccess PIN: ${pin}`,
    });
  };

  return (
    <ScrollView
      className="flex-1 bg-canvas p-4 dark:bg-canvas-dark"
      keyboardShouldPersistTaps="handled"
    >
      <View className="rounded-2xl border border-slate-200 bg-surface p-4 dark:border-slate-800 dark:bg-surface-dark">
        <Text className="mb-3 text-xs leading-5 text-slate-500 dark:text-slate-400">
          Set a 4 to 6 digit PIN so the guardian can view attendance, topics,
          homework, and payment status without creating an account.
        </Text>

        {serverError ? (
          <View className="mb-3 rounded-xl bg-rose-50 p-3 dark:bg-rose-950/40">
            <Text className="text-xs font-medium text-rose-700 dark:text-rose-300">
              {serverError}
            </Text>
          </View>
        ) : null}

        <Text className="mb-1 text-xs font-medium text-slate-600 dark:text-slate-300">
          Guardian Access PIN (4–6 digits)
        </Text>
        <Controller
          control={control}
          name="accessPin"
          render={({ field: { value, onChange, onBlur } }) => (
            <TextInput
              className="mb-2 h-12 rounded-xl border border-slate-200 bg-slate-50 px-3 text-center text-lg font-bold tracking-widest text-slate-900 dark:border-slate-700 dark:bg-elevated-dark dark:text-slate-100"
              keyboardType="number-pad"
              maxLength={6}
              placeholder="1234"
              placeholderTextColor="#94a3b8"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
            />
          )}
        />
        {errors.accessPin ? (
          <Text className="mb-3 text-xs text-rose-600">
            {errors.accessPin.message}
          </Text>
        ) : null}

        <Pressable
          onPress={() => void handleSubmit(onSubmit)()}
          disabled={isSubmitting}
          className="mt-2 h-12 flex-row items-center justify-center rounded-xl bg-indigo-accent"
        >
          {isSubmitting ? (
            <ActivityIndicator color="#ffffff" />
          ) : (
            <Text className="text-sm font-bold text-white">Generate Share Link</Text>
          )}
        </Pressable>

        {shareToken ? (
          <View className="mt-4 rounded-xl bg-emerald-50 p-3.5 dark:bg-emerald-950/40">
            <Text className="text-xs font-semibold text-emerald-800 dark:text-emerald-300">
              Share Token Ready
            </Text>
            <Text className="mt-1 text-xs text-emerald-700 dark:text-emerald-200">
              Token: {shareToken}
            </Text>
            <Pressable
              onPress={() => void handleNativeShare()}
              className="mt-3 h-10 flex-row items-center justify-center rounded-lg bg-emerald-accent"
            >
              <Share2 size={15} color="#ffffff" />
              <Text className="ml-1.5 text-xs font-bold text-white">
                Share via WhatsApp / SMS
              </Text>
            </Pressable>
          </View>
        ) : null}
      </View>
    </ScrollView>
  );
}
