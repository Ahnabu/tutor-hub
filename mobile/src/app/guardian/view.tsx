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
import { Lock, ShieldCheck } from 'lucide-react-native';
import { ApiError } from '@/lib/api';
import {
  guardianApi,
  type SharedGuardianTuitionView,
} from '@/lib/guardian-api';
import {
  verifySharePinFormSchema,
  type VerifySharePinFormValues,
} from '@/schemas';

function extractToken(raw: string): string {
  const trimmed = raw.trim();
  const match = trimmed.match(/\/guardian\/view\/([^/?#]+)/);
  return match ? match[1] : trimmed;
}

export default function GuardianShareViewerScreen() {
  const [serverError, setServerError] = useState<string | null>(null);
  const [unlocked, setUnlocked] = useState<SharedGuardianTuitionView | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<VerifySharePinFormValues>({
    resolver: zodResolver(verifySharePinFormSchema),
    defaultValues: { tokenInput: '', pin: '' },
  });

  const onSubmit = async (values: VerifySharePinFormValues) => {
    setServerError(null);
    const token = extractToken(values.tokenInput);
    try {
      const pinRes = await guardianApi.verifySharePin(token, values.pin);
      const viewToken = pinRes.data.viewToken;
      const viewRes = await guardianApi.getSharedTuition(token, viewToken);
      setUnlocked(viewRes.data);
    } catch (err) {
      setServerError(
        err instanceof ApiError ? err.message : 'Invalid token or PIN.'
      );
    }
  };

  if (unlocked) {
    const t = unlocked.tuition;
    const sessions = unlocked.recentSessions ?? [];
    return (
      <ScrollView
        className="flex-1 bg-canvas dark:bg-canvas-dark"
        contentContainerClassName="p-4 pb-10"
      >
        <View className="rounded-2xl border border-emerald-500/25 bg-surface p-4 dark:bg-surface-dark">
          <View className="flex-row items-center">
            <ShieldCheck size={16} color="#059669" />
            <Text className="ml-1.5 text-xs font-semibold text-emerald-accent dark:text-emerald-bright">
              PIN-Verified Guardian Progress View
            </Text>
          </View>
          <Text className="mt-2 text-lg font-bold text-slate-900 dark:text-slate-50">
            {t.title}
          </Text>
          {unlocked.teacher ? (
            <Text className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Tutor: {unlocked.teacher.name}
              {unlocked.teacher.institution ? ` (${unlocked.teacher.institution})` : ''}
            </Text>
          ) : null}

          <View className="mt-3 flex-row justify-between rounded-xl bg-slate-50 p-3 dark:bg-elevated-dark">
            <View>
              <Text className="text-[11px] text-slate-400">Cycle Progress</Text>
              <Text className="text-sm font-bold text-slate-900 dark:text-slate-100">
                {t.currentCycle?.completedDays ?? 0} /{' '}
                {t.scheduleConfig?.targetDaysPerCycle ?? 12} classes
              </Text>
            </View>
            <View className="items-end">
              <Text className="text-[11px] text-slate-400">Payment</Text>
              <Text className="text-sm font-bold text-emerald-accent dark:text-emerald-bright">
                {t.currentCycle?.paymentStatus ?? 'PENDING'}
              </Text>
            </View>
          </View>
        </View>

        <Text className="mb-2 mt-5 text-xs font-semibold uppercase tracking-wider text-slate-400">
          Recent Classes ({sessions.length})
        </Text>

        {sessions.map((s) => (
          <View
            key={s._id}
            className="mb-2.5 rounded-2xl border border-slate-200 bg-surface p-3.5 dark:border-slate-800 dark:bg-surface-dark"
          >
            <Text className="text-xs font-bold text-slate-900 dark:text-slate-100">
              {s.sessionLocalDate} • {s.sessionType}
            </Text>
            {s.entries.map((e, idx) => (
              <Text
                key={`${s._id}-${idx}`}
                className="mt-1 text-xs text-slate-600 dark:text-slate-300"
              >
                {e.subject} ({e.attendance}): {e.topicsTaught || 'Logged'}
              </Text>
            ))}
            {s.guardianVisibleRemarks ? (
              <Text className="mt-1 text-xs italic text-indigo-accent dark:text-indigo-bright">
                Note: {s.guardianVisibleRemarks}
              </Text>
            ) : null}
          </View>
        ))}

        <Pressable
          onPress={() => setUnlocked(null)}
          className="mt-4 h-11 items-center justify-center rounded-xl border border-slate-200 bg-surface dark:border-slate-800 dark:bg-surface-dark"
        >
          <Text className="text-xs font-semibold text-slate-700 dark:text-slate-200">
            Lock &amp; Open Another Link
          </Text>
        </Pressable>
      </ScrollView>
    );
  }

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
          <View className="mb-3 flex-row items-center">
            <Lock size={18} color="#4f46e5" />
            <Text className="ml-2 text-base font-bold text-slate-900 dark:text-slate-50">
              Guardian Progress Viewer
            </Text>
          </View>
          <Text className="mb-4 text-xs leading-5 text-slate-500 dark:text-slate-400">
            Paste the share link or token from your tutor and enter your 4–6 digit
            access PIN. No account required.
          </Text>

          {serverError ? (
            <View className="mb-3 rounded-xl bg-rose-50 p-3 dark:bg-rose-950/40">
              <Text className="text-xs font-medium text-rose-700 dark:text-rose-300">
                {serverError}
              </Text>
            </View>
          ) : null}

          <Text className="mb-1 text-xs font-medium text-slate-600 dark:text-slate-300">
            Share Link or Token
          </Text>
          <Controller
            control={control}
            name="tokenInput"
            render={({ field: { value, onChange, onBlur } }) => (
              <TextInput
                className="mb-2 h-11 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-elevated-dark dark:text-slate-100"
                placeholder="https://tutorhubbd.vercel.app/guardian/view/..."
                placeholderTextColor="#94a3b8"
                autoCapitalize="none"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
              />
            )}
          />
          {errors.tokenInput ? (
            <Text className="mb-3 text-xs text-rose-600">
              {errors.tokenInput.message}
            </Text>
          ) : null}

          <Text className="mb-1 mt-2 text-xs font-medium text-slate-600 dark:text-slate-300">
            Access PIN
          </Text>
          <Controller
            control={control}
            name="pin"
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
          {errors.pin ? (
            <Text className="mb-3 text-xs text-rose-600">{errors.pin.message}</Text>
          ) : null}

          <Pressable
            onPress={() => void handleSubmit(onSubmit)()}
            disabled={isSubmitting}
            className="mt-3 h-12 flex-row items-center justify-center rounded-xl bg-indigo-accent"
          >
            {isSubmitting ? (
              <ActivityIndicator color="#ffffff" />
            ) : (
              <Text className="text-sm font-bold text-white">Unlock Progress</Text>
            )}
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
