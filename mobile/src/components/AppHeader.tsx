import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Calendar, GraduationCap, LogIn, Mail } from 'lucide-react-native';
import { useAuth } from '@/context/AuthContext';

export function AppHeaderTitle({ subtitle }: { subtitle?: string }) {
  return (
    <View className="flex-row items-center">
      <View className="mr-2.5 h-8 w-8 items-center justify-center rounded-xl bg-emerald-accent">
        <GraduationCap size={18} color="#090d16" />
      </View>
      <View>
        <Text className="text-base font-bold text-slate-900 dark:text-slate-50">
          Tutor<Text className="text-emerald-accent dark:text-emerald-bright">Hub</Text>
        </Text>
        {subtitle ? (
          <Text className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
            {subtitle}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

export function AppHeaderActions() {
  const router = useRouter();
  const { isAuthenticated, user } = useAuth();
  const isTeacher = user?.roles?.includes('TEACHER');

  return (
    <View className="mr-3 flex-row items-center gap-2">
      {isTeacher ? (
        <Pressable
          onPress={() => router.push('/calendar')}
          hitSlop={8}
          className="h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-surface dark:border-slate-800 dark:bg-surface-dark"
          accessibilityLabel="Teacher Calendar"
        >
          <Calendar size={16} color="#4f46e5" />
        </Pressable>
      ) : null}

      <Pressable
        onPress={() => router.push('/contact')}
        hitSlop={8}
        className="h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-surface dark:border-slate-800 dark:bg-surface-dark"
        accessibilityLabel="Contact Support"
      >
        <Mail size={16} color="#059669" />
      </Pressable>

      {!isAuthenticated ? (
        <Pressable
          onPress={() => router.push('/login')}
          className="h-9 flex-row items-center rounded-xl bg-emerald-accent px-3"
        >
          <LogIn size={14} color="#ffffff" />
          <Text className="ml-1 text-xs font-bold text-white">Log In</Text>
        </Pressable>
      ) : null}
    </View>
  );
}
