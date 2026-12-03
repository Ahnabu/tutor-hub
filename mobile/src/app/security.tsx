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
import { LogOut, Shield } from 'lucide-react-native';
import { ApiError, authApi } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import {
  changePasswordFormSchema,
  type ChangePasswordFormValues,
} from '@/schemas';

export default function SecurityScreen() {
  const { signOut } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);
  const [loggingOutAll, setLoggingOutAll] = useState(false);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordFormSchema),
    defaultValues: { currentPassword: '', newPassword: '' },
  });

  const onChangePassword = async (values: ChangePasswordFormValues) => {
    setServerError(null);
    try {
      await authApi.changePassword(values.currentPassword, values.newPassword);
      reset();
      Alert.alert(
        'Password Updated',
        'Your password was changed. Other sessions have been revoked.'
      );
    } catch (err) {
      setServerError(
        err instanceof ApiError ? err.message : 'Failed to update password.'
      );
    }
  };

  const handleLogoutAll = () => {
    Alert.alert(
      'Sign Out All Devices',
      'Revoke all active mobile and web sessions for your account?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out All',
          style: 'destructive',
          onPress: async () => {
            setLoggingOutAll(true);
            try {
              await authApi.logoutAll();
            } catch {
              // ignore
            } finally {
              await signOut();
              setLoggingOutAll(false);
            }
          },
        },
      ]
    );
  };

  return (
    <ScrollView
      className="flex-1 bg-canvas p-4 dark:bg-canvas-dark"
      keyboardShouldPersistTaps="handled"
    >
      <View className="rounded-2xl border border-slate-200 bg-surface p-4 dark:border-slate-800 dark:bg-surface-dark">
        <View className="mb-3 flex-row items-center">
          <Shield size={16} color="#059669" />
          <Text className="ml-2 text-sm font-bold text-slate-900 dark:text-slate-50">
            Change Password
          </Text>
        </View>

        {serverError ? (
          <View className="mb-3 rounded-xl bg-rose-50 p-3 dark:bg-rose-950/40">
            <Text className="text-xs font-medium text-rose-700 dark:text-rose-300">
              {serverError}
            </Text>
          </View>
        ) : null}

        <Text className="mb-1 text-xs font-medium text-slate-600 dark:text-slate-300">
          Current Password
        </Text>
        <Controller
          control={control}
          name="currentPassword"
          render={({ field: { value, onChange, onBlur } }) => (
            <TextInput
              className="mb-3 h-11 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-elevated-dark dark:text-slate-100"
              secureTextEntry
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
          control={control}
          name="newPassword"
          render={({ field: { value, onChange, onBlur } }) => (
            <TextInput
              className="mb-2 h-11 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-elevated-dark dark:text-slate-100"
              placeholder="Min 8 chars, upper, number & symbol"
              placeholderTextColor="#94a3b8"
              secureTextEntry
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
            />
          )}
        />
        {errors.newPassword ? (
          <Text className="mb-3 text-xs text-rose-600">
            {errors.newPassword.message}
          </Text>
        ) : null}

        <Pressable
          onPress={() => void handleSubmit(onChangePassword)()}
          disabled={isSubmitting}
          className="mt-2 h-11 items-center justify-center rounded-xl bg-emerald-accent"
        >
          {isSubmitting ? (
            <ActivityIndicator color="#ffffff" />
          ) : (
            <Text className="text-sm font-bold text-white">Update Password</Text>
          )}
        </Pressable>
      </View>

      <Pressable
        onPress={handleLogoutAll}
        disabled={loggingOutAll}
        className="mt-5 h-12 flex-row items-center justify-center rounded-xl border border-rose-200 bg-rose-50 dark:border-rose-900/60 dark:bg-rose-950/30"
      >
        {loggingOutAll ? (
          <ActivityIndicator color="#e11d48" />
        ) : (
          <>
            <LogOut size={16} color="#e11d48" />
            <Text className="ml-2 text-sm font-semibold text-rose-600 dark:text-rose-400">
              Sign Out All Devices
            </Text>
          </>
        )}
      </Pressable>
    </ScrollView>
  );
}
