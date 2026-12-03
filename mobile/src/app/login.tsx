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
import { SafeAreaView } from 'react-native-safe-area-context';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, GraduationCap, Lock, Mail } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { authApi, ApiError } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { loginSchema, type LoginFormValues } from '@/schemas';

export default function LoginScreen() {
  const { signIn } = useAuth();
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      identifier: '',
      password: '',
    },
  });

  const onSubmit = async (values: LoginFormValues) => {
    setServerError(null);
    try {
      const res = await authApi.login(values.identifier, values.password);
      const { user, accessToken, refreshToken } = res.data;

      if (!user.roles.includes('TEACHER')) {
        setServerError('TutorHub Mobile v1 is currently for Teacher accounts.');
        return;
      }

      await signIn(user, accessToken, refreshToken);
    } catch (err) {
      if (err instanceof ApiError) {
        setServerError(err.message);
      } else {
        setServerError('Unable to sign in. Check your internet connection.');
      }
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-canvas dark:bg-canvas-dark">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        <ScrollView
          contentContainerClassName="flex-grow justify-center px-6 py-10"
          keyboardShouldPersistTaps="handled"
        >
          <View className="mb-8 items-center">
            <View className="mb-4 h-16 w-16 items-center justify-center rounded-2xl bg-emerald-accent">
              <GraduationCap size={32} color="#ffffff" />
            </View>
            <Text className="text-2xl font-bold text-slate-900 dark:text-slate-50">
              TutorHub
            </Text>
            <Text className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Sign in to manage your tuitions & daily lessons
            </Text>
          </View>

          <View className="rounded-2xl border border-slate-200 bg-surface p-5 dark:border-slate-800 dark:bg-surface-dark">
            {serverError ? (
              <View className="mb-4 rounded-xl bg-rose-50 p-3 dark:bg-rose-950/40">
                <Text className="text-sm font-medium text-rose-700 dark:text-rose-300">
                  {serverError}
                </Text>
              </View>
            ) : null}

            <View className="mb-4">
              <Text className="mb-1.5 text-sm font-medium text-slate-700 dark:text-slate-300">
                Email or Phone
              </Text>
              <Controller
                control={control}
                name="identifier"
                render={({ field: { onChange, onBlur, value } }) => (
                  <View className="flex-row items-center rounded-xl border border-slate-200 bg-slate-50 px-3.5 dark:border-slate-700 dark:bg-elevated-dark">
                    <Mail size={18} color="#64748b" />
                    <TextInput
                      className="ml-2.5 h-12 flex-1 text-base text-slate-900 dark:text-slate-100"
                      placeholder="tutor@example.com or 017..."
                      placeholderTextColor="#94a3b8"
                      autoCapitalize="none"
                      keyboardType="email-address"
                      onBlur={onBlur}
                      onChangeText={onChange}
                      value={value}
                      editable={!isSubmitting}
                    />
                  </View>
                )}
              />
              {errors.identifier ? (
                <Text className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                  {errors.identifier.message}
                </Text>
              ) : null}
            </View>

            <View className="mb-6">
              <Text className="mb-1.5 text-sm font-medium text-slate-700 dark:text-slate-300">
                Password
              </Text>
              <Controller
                control={control}
                name="password"
                render={({ field: { onChange, onBlur, value } }) => (
                  <View className="flex-row items-center rounded-xl border border-slate-200 bg-slate-50 px-3.5 dark:border-slate-700 dark:bg-elevated-dark">
                    <Lock size={18} color="#64748b" />
                    <TextInput
                      className="ml-2.5 h-12 flex-1 text-base text-slate-900 dark:text-slate-100"
                      placeholder="Enter your password"
                      placeholderTextColor="#94a3b8"
                      secureTextEntry={!showPassword}
                      onBlur={onBlur}
                      onChangeText={onChange}
                      value={value}
                      editable={!isSubmitting}
                    />
                    <Pressable
                      onPress={() => setShowPassword((prev) => !prev)}
                      hitSlop={10}
                    >
                      {showPassword ? (
                        <EyeOff size={18} color="#64748b" />
                      ) : (
                        <Eye size={18} color="#64748b" />
                      )}
                    </Pressable>
                  </View>
                )}
              />
              {errors.password ? (
                <Text className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                  {errors.password.message}
                </Text>
              ) : null}
            </View>

            <Pressable
              onPress={() => void handleSubmit(onSubmit)()}
              disabled={isSubmitting}
              className="h-12 flex-row items-center justify-center rounded-xl bg-emerald-accent active:opacity-90 disabled:opacity-60"
            >
              {isSubmitting ? (
                <ActivityIndicator color="#ffffff" />
              ) : (
                <Text className="text-base font-semibold text-white">Sign In</Text>
              )}
            </Pressable>

            <View className="mt-4 flex-row items-center justify-between">
              <Pressable onPress={() => router.push('/forgot-password')}>
                <Text className="text-xs font-medium text-indigo-accent dark:text-indigo-bright">
                  Forgot password?
                </Text>
              </Pressable>
              <Pressable onPress={() => router.push('/register')}>
                <Text className="text-xs font-semibold text-emerald-accent dark:text-emerald-bright">
                  Create account
                </Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
