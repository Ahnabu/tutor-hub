import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  GraduationCap,
  Lock,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  UserPlus,
} from 'lucide-react-native';
import { useAuth } from '@/context/AuthContext';

export default function HomeScreen() {
  const { isAuthenticated, user } = useAuth();
  const router = useRouter();

  return (
    <ScrollView
      className="flex-1 bg-canvas dark:bg-canvas-dark"
      contentContainerClassName="px-4 py-5 pb-10"
    >
      {/* Hero Card */}
      <View className="rounded-3xl border border-emerald-500/20 bg-surface p-5 dark:bg-surface-dark">
        <View className="mb-3 self-start rounded-full bg-emerald-100 px-3 py-1 dark:bg-emerald-950/60">
          <Text className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
            Zero Commission • Bangladesh
          </Text>
        </View>

        <View className="flex-row items-center">
          <View className="mr-3 h-12 w-12 items-center justify-center rounded-2xl bg-emerald-accent">
            <GraduationCap size={26} color="#090d16" />
          </View>
          <View className="flex-1">
            <Text className="text-xl font-bold text-slate-900 dark:text-slate-50">
              TutorHub
            </Text>
            <Text className="text-xs text-slate-500 dark:text-slate-400">
              Operations, Trust &amp; Memory for Private Tutors
            </Text>
          </View>
        </View>

        <Text className="mt-4 text-sm leading-5 text-slate-600 dark:text-slate-300">
          Manage tuition cycles, auto-prefill daily lessons with Next-Day Memory,
          share PIN-protected progress with parents, and connect directly with zero
          middleman cuts.
        </Text>

        {isAuthenticated ? (
          <Pressable
            onPress={() =>
              router.push(
                user?.roles?.includes('TEACHER') ? '/(tabs)' : '/guardian'
              )
            }
            className="mt-5 h-12 flex-row items-center justify-center rounded-xl bg-emerald-accent active:opacity-90"
          >
            <Text className="mr-2 text-sm font-bold text-white">
              {user?.roles?.includes('TEACHER')
                ? `Open My Tuitions (${user?.name?.split(' ')[0] ?? 'Tutor'})`
                : 'Open Guardian Portal'}
            </Text>
            <ArrowRight size={16} color="#ffffff" />
          </Pressable>
        ) : (
          <View className="mt-5 gap-2.5">
            <Pressable
              onPress={() => router.push('/login')}
              className="h-12 flex-row items-center justify-center rounded-xl bg-emerald-accent active:opacity-90"
            >
              <Text className="mr-2 text-sm font-bold text-white">Sign In</Text>
              <ArrowRight size={16} color="#ffffff" />
            </Pressable>

            <View className="flex-row gap-2.5">
              <Pressable
                onPress={() => router.push('/register')}
                className="h-11 flex-1 flex-row items-center justify-center rounded-xl border border-slate-200 bg-slate-50 active:opacity-80 dark:border-slate-700 dark:bg-elevated-dark"
              >
                <UserPlus size={15} color="#059669" />
                <Text className="ml-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200">
                  Create Account
                </Text>
              </Pressable>

              <Pressable
                onPress={() => router.push('/claim-guardian')}
                className="h-11 flex-1 flex-row items-center justify-center rounded-xl border border-slate-200 bg-slate-50 active:opacity-80 dark:border-slate-700 dark:bg-elevated-dark"
              >
                <ShieldCheck size={15} color="#4f46e5" />
                <Text className="ml-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200">
                  Claim Guardian
                </Text>
              </Pressable>
            </View>
          </View>
        )}
      </View>

      {/* Quick Browse Links */}
      <View className="mt-4 flex-row gap-3">
        <Pressable
          onPress={() => router.push('/(tabs)/teachers')}
          className="flex-1 flex-row items-center justify-center rounded-2xl border border-slate-200 bg-surface p-3.5 active:opacity-80 dark:border-slate-800 dark:bg-surface-dark"
        >
          <GraduationCap size={16} color="#059669" />
          <Text className="ml-2 text-xs font-bold text-slate-800 dark:text-slate-100">
            Browse Tutors
          </Text>
        </Pressable>
        <Pressable
          onPress={() => router.push('/(tabs)/marketplace')}
          className="flex-1 flex-row items-center justify-center rounded-2xl border border-slate-200 bg-surface p-3.5 active:opacity-80 dark:border-slate-800 dark:bg-surface-dark"
        >
          <ShoppingBag size={16} color="#4f46e5" />
          <Text className="ml-2 text-xs font-bold text-slate-800 dark:text-slate-100">
            Tuition Board
          </Text>
        </Pressable>
      </View>

      <Pressable
        onPress={() => router.push('/guardian/view')}
        className="mt-3 flex-row items-center justify-center rounded-2xl border border-indigo-200 bg-indigo-50 p-3 active:opacity-80 dark:border-indigo-900/60 dark:bg-indigo-950/30"
      >
        <Lock size={14} color="#4f46e5" />
        <Text className="ml-2 text-xs font-semibold text-indigo-700 dark:text-indigo-300">
          Parent? View Shared Progress with PIN
        </Text>
      </Pressable>

      <Pressable
        onPress={() => router.push('/contact')}
        className="mt-2.5 flex-row items-center justify-center rounded-2xl border border-slate-200 bg-surface p-3 active:opacity-80 dark:border-slate-800 dark:bg-surface-dark"
      >
        <Text className="text-xs font-semibold text-slate-600 dark:text-slate-300">
          Need help? Contact TutorHub Support
        </Text>
      </Pressable>

      {/* Trust KPIs */}
      <View className="mt-4 flex-row gap-3">
        <View className="flex-1 rounded-2xl border border-slate-200 bg-surface p-3.5 dark:border-slate-800 dark:bg-surface-dark">
          <Text className="text-lg font-bold text-emerald-accent dark:text-emerald-bright">
            100%
          </Text>
          <Text className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
            Vetted NID + Uni ID
          </Text>
        </View>
        <View className="flex-1 rounded-2xl border border-slate-200 bg-surface p-3.5 dark:border-slate-800 dark:bg-surface-dark">
          <Text className="text-lg font-bold text-indigo-accent dark:text-indigo-bright">
            0%
          </Text>
          <Text className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
            Agency Commission
          </Text>
        </View>
      </View>

      {/* Core Capabilities */}
      <Text className="mb-2.5 mt-6 text-xs font-semibold uppercase tracking-wider text-slate-400">
        Platform Capabilities
      </Text>

      <View className="gap-3">
        <View className="flex-row items-start rounded-2xl border border-slate-200 bg-surface p-4 dark:border-slate-800 dark:bg-surface-dark">
          <View className="mr-3 rounded-xl bg-emerald-100 p-2.5 dark:bg-emerald-950/60">
            <Sparkles size={18} color="#059669" />
          </View>
          <View className="flex-1">
            <Text className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Next-Day Memory Logger
            </Text>
            <Text className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Unfinished topics, homework, and next class plans carry forward automatically.
            </Text>
          </View>
        </View>

        <View className="flex-row items-start rounded-2xl border border-slate-200 bg-surface p-4 dark:border-slate-800 dark:bg-surface-dark">
          <View className="mr-3 rounded-xl bg-indigo-100 p-2.5 dark:bg-indigo-950/60">
            <Calendar size={18} color="#4f46e5" />
          </View>
          <View className="flex-1">
            <Text className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Cycle &amp; Fee Transparency
            </Text>
            <Text className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Track 12/16-day cycles, attendance, and payments with PIN-protected parent views.
            </Text>
          </View>
        </View>

        <View className="flex-row items-start rounded-2xl border border-slate-200 bg-surface p-4 dark:border-slate-800 dark:bg-surface-dark">
          <View className="mr-3 rounded-xl bg-amber-100 p-2.5 dark:bg-amber-950/60">
            <ShoppingBag size={18} color="#d97706" />
          </View>
          <View className="flex-1">
            <Text className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Direct Tuition Marketplace
            </Text>
            <Text className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Verified tutors &amp; guardians connect directly with anti-scam turnover signals.
            </Text>
          </View>
        </View>

        <View className="flex-row items-start rounded-2xl border border-slate-200 bg-surface p-4 dark:border-slate-800 dark:bg-surface-dark">
          <View className="mr-3 rounded-xl bg-slate-100 p-2.5 dark:bg-slate-800">
            <BookOpen size={18} color="#64748b" />
          </View>
          <View className="flex-1">
            <Text className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Offline-First Speed
            </Text>
            <Text className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              MMKV-cached schedules load instantly even on weak 3G/4G connections.
            </Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}
