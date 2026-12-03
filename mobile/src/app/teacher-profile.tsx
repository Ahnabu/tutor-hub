import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { ApiError } from '@/lib/api';
import { teacherProfileApi } from '@/lib/calendar-api';
import { useAuth } from '@/context/AuthContext';
import {
  updateTeacherProfileFormSchema,
  type UpdateTeacherProfileFormValues,
} from '@/schemas';

export default function EditTeacherProfileScreen() {
  const { user, refreshUser } = useAuth();
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);

  const tp = user?.teacherProfile;

  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<UpdateTeacherProfileFormValues>({
    resolver: zodResolver(updateTeacherProfileFormSchema) as any,
    defaultValues: {
      isPublic: tp?.isPublic ?? false,
      institution: tp?.institution ?? '',
      department: tp?.department ?? '',
      batchOrYear: tp?.batchOrYear ?? '',
      experienceYears: tp?.experienceYears ?? 0,
      bio: tp?.bio ?? '',
      subjectsText: tp?.subjectsOffered?.join(', ') ?? '',
      areasText: tp?.preferredAreas?.join(', ') ?? '',
      expectedRateRange: tp?.expectedRateRange ?? '',
    },
  });

  const onSubmit = async (values: UpdateTeacherProfileFormValues) => {
    setServerError(null);
    try {
      await teacherProfileApi.updateProfile({
        isPublic: values.isPublic,
        institution: values.institution || undefined,
        department: values.department || undefined,
        batchOrYear: values.batchOrYear || undefined,
        experienceYears: values.experienceYears,
        bio: values.bio || undefined,
        subjectsOffered: values.subjectsText
          ? values.subjectsText.split(',').map((s) => s.trim()).filter(Boolean)
          : [],
        preferredAreas: values.areasText
          ? values.areasText.split(',').map((s) => s.trim()).filter(Boolean)
          : [],
        expectedRateRange: values.expectedRateRange || undefined,
      });
      await refreshUser();
      Alert.alert('Profile Updated', 'Your public tutor profile has been saved.');
      router.back();
    } catch (err) {
      setServerError(
        err instanceof ApiError ? err.message : 'Failed to update profile.'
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

          <View className="mb-4 flex-row items-center justify-between rounded-xl bg-slate-50 p-3 dark:bg-elevated-dark">
            <View className="flex-1 pr-3">
              <Text className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                Public Directory Visibility
              </Text>
              <Text className="text-[11px] text-slate-500 dark:text-slate-400">
                Show your profile in the Tutors Directory
              </Text>
            </View>
            <Controller
              control={control}
              name="isPublic"
              render={({ field: { value, onChange } }) => (
                <Switch
                  value={value}
                  onValueChange={onChange}
                  trackColor={{ true: '#059669' }}
                />
              )}
            />
          </View>

          <Text className="mb-1 text-xs font-medium text-slate-600 dark:text-slate-300">
            University / Institution
          </Text>
          <Controller
            control={control}
            name="institution"
            render={({ field: { value, onChange, onBlur } }) => (
              <TextInput
                className="mb-3 h-11 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-elevated-dark dark:text-slate-100"
                placeholder="BUET / Dhaka University"
                placeholderTextColor="#94a3b8"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
              />
            )}
          />

          <Text className="mb-1 text-xs font-medium text-slate-600 dark:text-slate-300">
            Department
          </Text>
          <Controller
            control={control}
            name="department"
            render={({ field: { value, onChange, onBlur } }) => (
              <TextInput
                className="mb-3 h-11 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-elevated-dark dark:text-slate-100"
                placeholder="CSE / EEE / Physics"
                placeholderTextColor="#94a3b8"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
              />
            )}
          />

          <Text className="mb-1 text-xs font-medium text-slate-600 dark:text-slate-300">
            Subjects Offered (comma-separated)
          </Text>
          <Controller
            control={control}
            name="subjectsText"
            render={({ field: { value, onChange, onBlur } }) => (
              <TextInput
                className="mb-3 h-11 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-elevated-dark dark:text-slate-100"
                placeholder="Physics, Higher Math, Chemistry"
                placeholderTextColor="#94a3b8"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
              />
            )}
          />

          <Text className="mb-1 text-xs font-medium text-slate-600 dark:text-slate-300">
            Preferred Areas (comma-separated)
          </Text>
          <Controller
            control={control}
            name="areasText"
            render={({ field: { value, onChange, onBlur } }) => (
              <TextInput
                className="mb-3 h-11 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-elevated-dark dark:text-slate-100"
                placeholder="Dhanmondi, Mohammadpur, Online"
                placeholderTextColor="#94a3b8"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
              />
            )}
          />

          <Text className="mb-1 text-xs font-medium text-slate-600 dark:text-slate-300">
            Expected Monthly Fee Range
          </Text>
          <Controller
            control={control}
            name="expectedRateRange"
            render={({ field: { value, onChange, onBlur } }) => (
              <TextInput
                className="mb-3 h-11 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-elevated-dark dark:text-slate-100"
                placeholder="6,000 - 10,000 BDT"
                placeholderTextColor="#94a3b8"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
              />
            )}
          />

          <Text className="mb-1 text-xs font-medium text-slate-600 dark:text-slate-300">
            Bio
          </Text>
          <Controller
            control={control}
            name="bio"
            render={({ field: { value, onChange, onBlur } }) => (
              <TextInput
                className="mb-4 min-h-[80px] rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-elevated-dark dark:text-slate-100"
                multiline
                textAlignVertical="top"
                placeholder="Tell guardians about your teaching style..."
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
              <Text className="text-sm font-bold text-white">Save Profile</Text>
            )}
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
