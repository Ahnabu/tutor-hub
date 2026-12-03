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
import { ApiError, authApi } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { claimGuardianSchema, type ClaimGuardianFormValues } from '@/schemas';

export default function ClaimGuardianScreen() {
  const { signIn } = useAuth();
  const [otpRequested, setOtpRequested] = useState(false);
  const [starting, setStarting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<ClaimGuardianFormValues>({
    resolver: zodResolver(claimGuardianSchema),
    defaultValues: {
      claimToken: '',
      otp: '',
      password: '',
    },
  });

  const handleStartClaim = async () => {
    const token = getValues('claimToken').trim();
    if (token.length < 10) {
      setServerError('Enter a valid guardian claim token.');
      return;
    }
    setServerError(null);
    setStarting(true);
    try {
      const res = await authApi.claimStart(token);
      setOtpRequested(true);
      Alert.alert(
        'OTP Sent',
        res.data.message || 'Verification code sent to your registered contact.'
      );
    } catch (err) {
      setServerError(
        err instanceof ApiError ? err.message : 'Unable to start guardian claim.'
      );
    } finally {
      setStarting(false);
    }
  };

  const onSubmit = async (values: ClaimGuardianFormValues) => {
    setServerError(null);
    try {
      const res = await authApi.claimVerify(
        values.claimToken,
        values.otp,
        values.password
      );
      const { user, accessToken, refreshToken } = res.data;
      await signIn(user, accessToken, refreshToken);
    } catch (err) {
      setServerError(
        err instanceof ApiError ? err.message : 'Guardian claim failed.'
      );
    }
  };

  return (
    <ScrollView
      className="flex-1 bg-canvas p-5 dark:bg-canvas-dark"
      keyboardShouldPersistTaps="handled"
    >
      <View className="rounded-2xl border border-slate-200 bg-surface p-5 dark:border-slate-800 dark:bg-surface-dark">
        <Text className="mb-3 text-xs leading-5 text-slate-500 dark:text-slate-400">
          Claim the guardian account created by your tutor to track all students,
          schedules, and payments in one place.
        </Text>

        {serverError ? (
          <View className="mb-4 rounded-xl bg-rose-50 p-3 dark:bg-rose-950/40">
            <Text className="text-sm font-medium text-rose-700 dark:text-rose-300">
              {serverError}
            </Text>
          </View>
        ) : null}

        <Text className="mb-1 text-xs font-medium text-slate-600 dark:text-slate-300">
          Claim Token
        </Text>
        <Controller
          control={control}
          name="claimToken"
          render={({ field: { value, onChange, onBlur } }) => (
            <TextInput
              className="mb-3 h-11 rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-elevated-dark dark:text-slate-100"
              placeholder="Paste claim token from your tutor"
              placeholderTextColor="#94a3b8"
              autoCapitalize="none"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
            />
          )}
        />

        {!otpRequested ? (
          <Pressable
            onPress={() => void handleStartClaim()}
            disabled={starting}
            className="h-12 flex-row items-center justify-center rounded-xl bg-indigo-accent"
          >
            {starting ? (
              <ActivityIndicator color="#ffffff" />
            ) : (
              <Text className="text-sm font-bold text-white">Send Verification OTP</Text>
            )}
          </Pressable>
        ) : (
          <>
            <Text className="mb-1 text-xs font-medium text-slate-600 dark:text-slate-300">
              6-Digit OTP
            </Text>
            <Controller
              control={control}
              name="otp"
              render={({ field: { value, onChange, onBlur } }) => (
                <TextInput
                  className="mb-3 h-11 rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-elevated-dark dark:text-slate-100"
                  placeholder="000000"
                  placeholderTextColor="#94a3b8"
                  keyboardType="number-pad"
                  maxLength={6}
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                />
              )}
            />

            <Text className="mb-1 text-xs font-medium text-slate-600 dark:text-slate-300">
              Set Password
            </Text>
            <Controller
              control={control}
              name="password"
              render={({ field: { value, onChange, onBlur } }) => (
                <TextInput
                  className="mb-2 h-11 rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-elevated-dark dark:text-slate-100"
                  placeholder="Min 8 chars, upper, number & symbol"
                  placeholderTextColor="#94a3b8"
                  secureTextEntry
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                />
              )}
            />
            {errors.password ? (
              <Text className="mb-3 text-xs text-rose-600">
                {errors.password.message}
              </Text>
            ) : null}

            <Pressable
              onPress={() => void handleSubmit(onSubmit)()}
              disabled={isSubmitting}
              className="mt-2 h-12 flex-row items-center justify-center rounded-xl bg-emerald-accent"
            >
              {isSubmitting ? (
                <ActivityIndicator color="#ffffff" />
              ) : (
                <Text className="text-sm font-bold text-white">
                  Complete Claim &amp; Sign In
                </Text>
              )}
            </Pressable>
          </>
        )}
      </View>
    </ScrollView>
  );
}
