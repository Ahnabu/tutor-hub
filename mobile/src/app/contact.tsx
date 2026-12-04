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
import { useRouter } from 'expo-router';
import { Mail, Send } from 'lucide-react-native';
import { ApiError, supportApi } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import {
  contactSupportFormSchema,
  type ContactSupportFormValues,
} from '@/schemas';

export default function MobileContactScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactSupportFormValues>({
    resolver: zodResolver(contactSupportFormSchema),
    defaultValues: {
      name: user?.name ?? '',
      email: user?.email ?? '',
      phone: user?.phone ?? '',
      subject: '',
      message: '',
    },
  });

  const onSubmit = async (values: ContactSupportFormValues) => {
    setServerError(null);
    try {
      await supportApi.sendContact(values);
      Alert.alert(
        'Message Sent',
        'Thank you for contacting TutorHub. We will reply to your email shortly.',
        [{ text: 'OK', onPress: () => router.back() }]
      );
      reset({
        name: user?.name ?? '',
        email: user?.email ?? '',
        phone: user?.phone ?? '',
        subject: '',
        message: '',
      });
    } catch (err) {
      setServerError(
        err instanceof ApiError ? err.message : 'Failed to send message.'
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
          <View className="mb-3 flex-row items-center">
            <Mail size={18} color="#059669" />
            <Text className="ml-2 text-base font-bold text-slate-900 dark:text-slate-50">
              Contact TutorHub Support
            </Text>
          </View>
          <Text className="mb-4 text-xs leading-5 text-slate-500 dark:text-slate-400">
            Questions about verification, tuitions, or feedback? Send us a direct
            message.
          </Text>

          {serverError ? (
            <View className="mb-3 rounded-xl bg-rose-50 p-3 dark:bg-rose-950/40">
              <Text className="text-xs font-medium text-rose-700 dark:text-rose-300">
                {serverError}
              </Text>
            </View>
          ) : null}

          <Text className="mb-1 text-xs font-medium text-slate-600 dark:text-slate-300">
            Full Name
          </Text>
          <Controller
            control={control}
            name="name"
            render={({ field: { value, onChange, onBlur } }) => (
              <TextInput
                className="mb-2 h-11 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-elevated-dark dark:text-slate-100"
                placeholder="Your name"
                placeholderTextColor="#94a3b8"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
              />
            )}
          />
          {errors.name ? (
            <Text className="mb-2 text-xs text-rose-600">{errors.name.message}</Text>
          ) : null}

          <Text className="mb-1 mt-1 text-xs font-medium text-slate-600 dark:text-slate-300">
            Email Address
          </Text>
          <Controller
            control={control}
            name="email"
            render={({ field: { value, onChange, onBlur } }) => (
              <TextInput
                className="mb-2 h-11 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-elevated-dark dark:text-slate-100"
                placeholder="you@example.com"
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
            <Text className="mb-2 text-xs text-rose-600">{errors.email.message}</Text>
          ) : null}

          <Text className="mb-1 mt-1 text-xs font-medium text-slate-600 dark:text-slate-300">
            Phone (Optional)
          </Text>
          <Controller
            control={control}
            name="phone"
            render={({ field: { value, onChange, onBlur } }) => (
              <TextInput
                className="mb-2 h-11 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-elevated-dark dark:text-slate-100"
                placeholder="017XXXXXXXX"
                placeholderTextColor="#94a3b8"
                keyboardType="phone-pad"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
              />
            )}
          />

          <Text className="mb-1 mt-1 text-xs font-medium text-slate-600 dark:text-slate-300">
            Subject
          </Text>
          <Controller
            control={control}
            name="subject"
            render={({ field: { value, onChange, onBlur } }) => (
              <TextInput
                className="mb-2 h-11 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-elevated-dark dark:text-slate-100"
                placeholder="Verification / Billing / Inquiry"
                placeholderTextColor="#94a3b8"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
              />
            )}
          />
          {errors.subject ? (
            <Text className="mb-2 text-xs text-rose-600">
              {errors.subject.message}
            </Text>
          ) : null}

          <Text className="mb-1 mt-1 text-xs font-medium text-slate-600 dark:text-slate-300">
            Message
          </Text>
          <Controller
            control={control}
            name="message"
            render={({ field: { value, onChange, onBlur } }) => (
              <TextInput
                className="mb-3 min-h-[100px] rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-elevated-dark dark:text-slate-100"
                multiline
                textAlignVertical="top"
                placeholder="Write your message..."
                placeholderTextColor="#94a3b8"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
              />
            )}
          />
          {errors.message ? (
            <Text className="mb-3 text-xs text-rose-600">
              {errors.message.message}
            </Text>
          ) : null}

          <Pressable
            onPress={() => void handleSubmit(onSubmit)()}
            disabled={isSubmitting}
            className="h-12 flex-row items-center justify-center rounded-xl bg-emerald-accent"
          >
            {isSubmitting ? (
              <ActivityIndicator color="#ffffff" />
            ) : (
              <>
                <Send size={16} color="#ffffff" />
                <Text className="ml-2 text-sm font-bold text-white">Send Message</Text>
              </>
            )}
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
