import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useLocalSearchParams } from 'expo-router';
import { ApiError, authApi } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { verifyEmailSchema, type VerifyEmailFormValues } from '@/schemas';

export default function VerifyEmailScreen() {
  const { email: initialEmail } = useLocalSearchParams<{ email?: string }>();
  const { signIn } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);
  const [resending, setResending] = useState(false);

  const {
    control,
    handleSubmit,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<VerifyEmailFormValues>({
    resolver: zodResolver(verifyEmailSchema),
    defaultValues: {
      email: initialEmail || '',
      otp: '',
    },
  });

  const onSubmit = async (values: VerifyEmailFormValues) => {
    setServerError(null);
    try {
      const res = await authApi.verifyEmail(values.email, values.otp);
      const { user, accessToken, refreshToken } = res.data;
      await signIn(user, accessToken, refreshToken);
    } catch (err) {
      setServerError(
        err instanceof ApiError ? err.message : 'Verification failed.'
      );
    }
  };

  const handleResend = async () => {
    const email = getValues('email');
    if (!email) {
      setServerError('Enter your email address first.');
      return;
    }
    setResending(true);
    try {
      await authApi.resendOtp(email);
      Alert.alert('OTP Sent', 'A new 6-digit verification code has been sent.');
    } catch (err) {
      setServerError(
        err instanceof ApiError ? err.message : 'Could not resend OTP.'
      );
    } finally {
      setResending(false);
    }
  };

  return (
    <ScrollView
      className="flex-1 bg-canvas p-5 dark:bg-canvas-dark"
      keyboardShouldPersistTaps="handled"
    >
      <View className="rounded-2xl border border-slate-200 bg-surface p-5 dark:border-slate-800 dark:bg-surface-dark">
        <Text className="mb-4 text-xs leading-5 text-slate-500 dark:text-slate-400">
          Enter the 6-digit verification code sent to your email address.
        </Text>

        {serverError ? (
          <View className="mb-4 rounded-xl bg-rose-50 p-3 dark:bg-rose-950/40">
            <Text className="text-sm font-medium text-rose-700 dark:text-rose-300">
              {serverError}
            </Text>
          </View>
        ) : null}

        <Text className="mb-1 text-xs font-medium text-slate-600 dark:text-slate-300">
          Email
        </Text>
        <Controller
          control={control}
          name="email"
          render={({ field: { value, onChange, onBlur } }) => (
            <TextInput
              className="mb-3 h-11 rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-elevated-dark dark:text-slate-100"
              autoCapitalize="none"
              keyboardType="email-address"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
            />
          )}
        />
        {errors.email ? (
          <Text className="mb-3 text-xs text-rose-600">{errors.email.message}</Text>
        ) : null}

        <Text className="mb-1 text-xs font-medium text-slate-600 dark:text-slate-300">
          6-Digit Code
        </Text>
        <Controller
          control={control}
          name="otp"
          render={({ field: { value, onChange, onBlur } }) => (
            <TextInput
              className="mb-2 h-12 rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-center text-lg font-bold tracking-widest text-slate-900 dark:border-slate-700 dark:bg-elevated-dark dark:text-slate-100"
              keyboardType="number-pad"
              maxLength={6}
              placeholder="000000"
              placeholderTextColor="#94a3b8"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
            />
          )}
        />
        {errors.otp ? (
          <Text className="mb-3 text-xs text-rose-600">{errors.otp.message}</Text>
        ) : null}

        <Pressable
          onPress={() => void handleSubmit(onSubmit)()}
          disabled={isSubmitting}
          className="mt-2 h-12 flex-row items-center justify-center rounded-xl bg-emerald-accent active:opacity-90 disabled:opacity-60"
        >
          {isSubmitting ? (
            <ActivityIndicator color="#ffffff" />
          ) : (
            <Text className="text-sm font-bold text-white">Verify &amp; Sign In</Text>
          )}
        </Pressable>

        <Pressable
          onPress={() => void handleResend()}
          disabled={resending}
          className="mt-4 items-center py-2"
        >
          <Text className="text-xs font-semibold text-indigo-accent dark:text-indigo-bright">
            {resending ? 'Sending...' : 'Resend verification code'}
          </Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}
