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
import { useRouter } from 'expo-router';
import { ApiError, authApi } from '@/lib/api';
import {
  forgotPasswordSchema,
  resetPasswordSchema,
  type ForgotPasswordFormValues,
  type ResetPasswordFormValues,
} from '@/schemas';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const [step, setStep] = useState<'request' | 'reset'>('request');
  const [serverError, setServerError] = useState<string | null>(null);

  const requestForm = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });

  const resetForm = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { token: '', newPassword: '' },
  });

  const onRequest = async (values: ForgotPasswordFormValues) => {
    setServerError(null);
    try {
      await authApi.forgotPassword(values.email);
      Alert.alert(
        'Reset Link Sent',
        'Check your email for the reset token, then enter it below.'
      );
      setStep('reset');
    } catch (err) {
      setServerError(
        err instanceof ApiError ? err.message : 'Unable to send reset email.'
      );
    }
  };

  const onReset = async (values: ResetPasswordFormValues) => {
    setServerError(null);
    try {
      await authApi.resetPassword(values.token, values.newPassword);
      Alert.alert('Password Updated', 'You can now sign in with your new password.');
      router.replace('/login');
    } catch (err) {
      setServerError(
        err instanceof ApiError ? err.message : 'Password reset failed.'
      );
    }
  };

  return (
    <ScrollView
      className="flex-1 bg-canvas p-5 dark:bg-canvas-dark"
      keyboardShouldPersistTaps="handled"
    >
      <View className="rounded-2xl border border-slate-200 bg-surface p-5 dark:border-slate-800 dark:bg-surface-dark">
        {serverError ? (
          <View className="mb-4 rounded-xl bg-rose-50 p-3 dark:bg-rose-950/40">
            <Text className="text-sm font-medium text-rose-700 dark:text-rose-300">
              {serverError}
            </Text>
          </View>
        ) : null}

        {step === 'request' ? (
          <>
            <Text className="mb-3 text-xs leading-5 text-slate-500 dark:text-slate-400">
              Enter your registered email address to receive a password reset token.
            </Text>
            <Controller
              control={requestForm.control}
              name="email"
              render={({ field: { value, onChange, onBlur } }) => (
                <TextInput
                  className="mb-2 h-11 rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-elevated-dark dark:text-slate-100"
                  placeholder="tutor@example.com"
                  placeholderTextColor="#94a3b8"
                  autoCapitalize="none"
                  keyboardType="email-address"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                />
              )}
            />
            {requestForm.formState.errors.email ? (
              <Text className="mb-3 text-xs text-rose-600">
                {requestForm.formState.errors.email.message}
              </Text>
            ) : null}

            <Pressable
              onPress={() => void requestForm.handleSubmit(onRequest)()}
              disabled={requestForm.formState.isSubmitting}
              className="mt-2 h-12 flex-row items-center justify-center rounded-xl bg-emerald-accent"
            >
              {requestForm.formState.isSubmitting ? (
                <ActivityIndicator color="#ffffff" />
              ) : (
                <Text className="text-sm font-bold text-white">Send Reset Token</Text>
              )}
            </Pressable>

            <Pressable onPress={() => setStep('reset')} className="mt-4 items-center py-2">
              <Text className="text-xs font-semibold text-indigo-accent dark:text-indigo-bright">
                Already have a reset token?
              </Text>
            </Pressable>
          </>
        ) : (
          <>
            <Text className="mb-1 text-xs font-medium text-slate-600 dark:text-slate-300">
              Reset Token
            </Text>
            <Controller
              control={resetForm.control}
              name="token"
              render={({ field: { value, onChange, onBlur } }) => (
                <TextInput
                  className="mb-3 h-11 rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-elevated-dark dark:text-slate-100"
                  placeholder="Paste reset token"
                  placeholderTextColor="#94a3b8"
                  autoCapitalize="none"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                />
              )}
            />

            <Text className="mb-1 text-xs font-medium text-slate-600 dark:text-slate-300">
              New Password
            </Text>
            <Controller
              control={resetForm.control}
              name="newPassword"
              render={({ field: { value, onChange, onBlur } }) => (
                <TextInput
                  className="mb-3 h-11 rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-elevated-dark dark:text-slate-100"
                  placeholder="Min 8 chars, upper, number & symbol"
                  placeholderTextColor="#94a3b8"
                  secureTextEntry
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                />
              )}
            />
            {resetForm.formState.errors.newPassword ? (
              <Text className="mb-3 text-xs text-rose-600">
                {resetForm.formState.errors.newPassword.message}
              </Text>
            ) : null}

            <Pressable
              onPress={() => void resetForm.handleSubmit(onReset)()}
              disabled={resetForm.formState.isSubmitting}
              className="mt-2 h-12 flex-row items-center justify-center rounded-xl bg-emerald-accent"
            >
              {resetForm.formState.isSubmitting ? (
                <ActivityIndicator color="#ffffff" />
              ) : (
                <Text className="text-sm font-bold text-white">Update Password</Text>
              )}
            </Pressable>
          </>
        )}
      </View>
    </ScrollView>
  );
}
