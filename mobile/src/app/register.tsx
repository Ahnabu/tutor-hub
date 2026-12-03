import React, { useState } from 'react';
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
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { ApiError, authApi } from '@/lib/api';
import { registerSchema, type RegisterFormValues } from '@/schemas';

export default function RegisterScreen() {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      password: '',
      role: 'TEACHER',
    },
  });

  const onSubmit = async (values: RegisterFormValues) => {
    setServerError(null);
    try {
      await authApi.register(values);
      router.replace({
        pathname: '/verify-email',
        params: { email: values.email },
      });
    } catch (err) {
      setServerError(
        err instanceof ApiError ? err.message : 'Registration failed. Try again.'
      );
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      className="flex-1 bg-canvas dark:bg-canvas-dark"
    >
      <ScrollView
        contentContainerClassName="p-5 pb-10"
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

          <Text className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Account Role
          </Text>
          <Controller
            control={control}
            name="role"
            render={({ field: { value, onChange } }) => (
              <View className="mb-4 flex-row gap-2">
                {(['TEACHER', 'GUARDIAN'] as const).map((r) => {
                  const active = value === r;
                  return (
                    <Pressable
                      key={r}
                      onPress={() => onChange(r)}
                      className={`flex-1 items-center rounded-xl py-2.5 ${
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
                        {r === 'TEACHER' ? 'Tutor' : 'Guardian'}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            )}
          />

          <Text className="mb-1 text-xs font-medium text-slate-600 dark:text-slate-300">
            Full Name
          </Text>
          <Controller
            control={control}
            name="name"
            render={({ field: { value, onChange, onBlur } }) => (
              <TextInput
                className="mb-1 h-11 rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-elevated-dark dark:text-slate-100"
                placeholder="e.g. Tariqul Islam"
                placeholderTextColor="#94a3b8"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
              />
            )}
          />
          {errors.name ? (
            <Text className="mb-3 text-xs text-rose-600">{errors.name.message}</Text>
          ) : (
            <View className="mb-3" />
          )}

          <Text className="mb-1 text-xs font-medium text-slate-600 dark:text-slate-300">
            Email Address
          </Text>
          <Controller
            control={control}
            name="email"
            render={({ field: { value, onChange, onBlur } }) => (
              <TextInput
                className="mb-1 h-11 rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-elevated-dark dark:text-slate-100"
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
          {errors.email ? (
            <Text className="mb-3 text-xs text-rose-600">{errors.email.message}</Text>
          ) : (
            <View className="mb-3" />
          )}

          <Text className="mb-1 text-xs font-medium text-slate-600 dark:text-slate-300">
            Phone Number (BD)
          </Text>
          <Controller
            control={control}
            name="phone"
            render={({ field: { value, onChange, onBlur } }) => (
              <TextInput
                className="mb-1 h-11 rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-elevated-dark dark:text-slate-100"
                placeholder="017XXXXXXXX"
                placeholderTextColor="#94a3b8"
                keyboardType="phone-pad"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
              />
            )}
          />
          {errors.phone ? (
            <Text className="mb-3 text-xs text-rose-600">{errors.phone.message}</Text>
          ) : (
            <View className="mb-3" />
          )}

          <Text className="mb-1 text-xs font-medium text-slate-600 dark:text-slate-300">
            Password
          </Text>
          <Controller
            control={control}
            name="password"
            render={({ field: { value, onChange, onBlur } }) => (
              <TextInput
                className="mb-1 h-11 rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-elevated-dark dark:text-slate-100"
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
            <Text className="mb-4 text-xs text-rose-600">{errors.password.message}</Text>
          ) : (
            <View className="mb-4" />
          )}

          <Pressable
            onPress={() => void handleSubmit(onSubmit)()}
            disabled={isSubmitting}
            className="h-12 flex-row items-center justify-center rounded-xl bg-emerald-accent active:opacity-90 disabled:opacity-60"
          >
            {isSubmitting ? (
              <ActivityIndicator color="#ffffff" />
            ) : (
              <Text className="text-sm font-bold text-white">Create Account</Text>
            )}
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
