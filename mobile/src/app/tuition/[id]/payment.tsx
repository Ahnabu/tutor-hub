import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ApiError } from '@/lib/api';
import { tuitionApi } from '@/lib/tuition-api';
import {
  recordPaymentFormSchema,
  type RecordPaymentFormValues,
} from '@/schemas';
import type { PaymentMethod } from '@/types';

const METHODS: PaymentMethod[] = ['CASH', 'BKASH', 'NAGAD', 'BANK'];

export default function RecordPaymentScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RecordPaymentFormValues>({
    resolver: zodResolver(recordPaymentFormSchema) as any,
    defaultValues: {
      amount: 0,
      method: 'CASH',
      reference: '',
      note: '',
      advanceCycle: false,
    },
  });

  const onSubmit = async (values: RecordPaymentFormValues) => {
    setServerError(null);
    try {
      await tuitionApi.recordPayment(id, values);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['tuitions'] }),
        queryClient.invalidateQueries({ queryKey: ['tuition', id] }),
      ]);
      Alert.alert('Payment Recorded', 'Tuition ledger has been updated.');
      router.back();
    } catch (err) {
      setServerError(
        err instanceof ApiError ? err.message : 'Failed to record payment.'
      );
    }
  };

  return (
    <ScrollView
      className="flex-1 bg-canvas p-4 dark:bg-canvas-dark"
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

        <Text className="mb-1 text-xs font-medium text-slate-600 dark:text-slate-300">
          Amount (BDT)
        </Text>
        <Controller
          control={control}
          name="amount"
          render={({ field: { value, onChange } }) => (
            <TextInput
              className="mb-2 h-11 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-elevated-dark dark:text-slate-100"
              keyboardType="numeric"
              placeholder="6000"
              placeholderTextColor="#94a3b8"
              value={value ? String(value) : ''}
              onChangeText={onChange}
            />
          )}
        />
        {errors.amount ? (
          <Text className="mb-2 text-xs text-rose-600">{errors.amount.message}</Text>
        ) : null}

        <Text className="mb-1.5 mt-2 text-xs font-medium text-slate-600 dark:text-slate-300">
          Payment Method
        </Text>
        <Controller
          control={control}
          name="method"
          render={({ field: { value, onChange } }) => (
            <View className="mb-3 flex-row gap-2">
              {METHODS.map((m) => {
                const active = value === m;
                return (
                  <Pressable
                    key={m}
                    onPress={() => onChange(m)}
                    className={`flex-1 items-center rounded-xl py-2 ${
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
                      {m}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          )}
        />

        <Text className="mb-1 text-xs font-medium text-slate-600 dark:text-slate-300">
          Transaction / Reference (Optional)
        </Text>
        <Controller
          control={control}
          name="reference"
          render={({ field: { value, onChange, onBlur } }) => (
            <TextInput
              className="mb-3 h-11 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-elevated-dark dark:text-slate-100"
              placeholder="bKash TrxID / Cash receipt"
              placeholderTextColor="#94a3b8"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
            />
          )}
        />

        <View className="mb-4 flex-row items-center justify-between rounded-xl bg-slate-50 p-3 dark:bg-elevated-dark">
          <View className="flex-1 pr-3">
            <Text className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              Start Next Cycle
            </Text>
            <Text className="text-[11px] text-slate-500 dark:text-slate-400">
              Close current cycle and reset day counter to 0
            </Text>
          </View>
          <Controller
            control={control}
            name="advanceCycle"
            render={({ field: { value, onChange } }) => (
              <Switch
                value={value}
                onValueChange={onChange}
                trackColor={{ true: '#059669' }}
              />
            )}
          />
        </View>

        <Pressable
          onPress={() => void handleSubmit(onSubmit)()}
          disabled={isSubmitting}
          className="h-12 flex-row items-center justify-center rounded-xl bg-emerald-accent"
        >
          {isSubmitting ? (
            <ActivityIndicator color="#ffffff" />
          ) : (
            <Text className="text-sm font-bold text-white">Record Payment</Text>
          )}
        </Pressable>
      </View>
    </ScrollView>
  );
}
