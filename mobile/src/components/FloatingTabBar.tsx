import React from 'react';
import { Pressable, Text, View, useColorScheme } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  BookOpen,
  Compass,
  GraduationCap,
  Home,
  Plus,
  ShieldCheck,
  ShoppingBag,
  User,
} from 'lucide-react-native';
import { useAuth } from '@/context/AuthContext';

interface FloatingTabBarProps {
  state: {
    index: number;
    routes: { name: string }[];
  };
}

export function FloatingTabBar({ state }: FloatingTabBarProps) {
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const router = useRouter();
  const { isAuthenticated, user } = useAuth();

  const isTeacher = user?.roles?.includes('TEACHER');
  const isGuardian = user?.roles?.includes('GUARDIAN');
  const isAdmin = user?.roles?.includes('ADMIN');

  const activeRouteName = state.routes[state.index]?.name;
  const activeColor = isDark ? '#10b981' : '#059669';
  const inactiveColor = isDark ? '#94a3b8' : '#64748b';

  const handleCenterAction = () => {
    if (isAuthenticated && isTeacher) {
      router.push('/tuition/create');
    } else if (isAuthenticated && isGuardian) {
      router.push('/marketplace/create');
    } else if (isAuthenticated && isAdmin) {
      router.push('/admin');
    } else {
      router.navigate('/(tabs)/teachers');
    }
  };

  const secondTabLabel = isAuthenticated
    ? isTeacher
      ? 'Tuitions'
      : isGuardian
        ? 'My Kids'
        : 'Admin'
    : 'Tutors';

  const isSecondTabActive = isAuthenticated
    ? isTeacher
      ? activeRouteName === 'index'
      : false
    : activeRouteName === 'teachers';

  const handleSecondTabPress = () => {
    if (!isAuthenticated) {
      router.navigate('/(tabs)/teachers');
    } else if (isTeacher) {
      router.navigate('/(tabs)');
    } else if (isGuardian) {
      router.push('/guardian');
    } else if (isAdmin) {
      router.push('/admin');
    }
  };

  return (
    <View
      style={{ paddingBottom: Math.max(insets.bottom, 10) }}
      className="bg-canvas px-3 pt-1 dark:bg-canvas-dark"
    >
      <View className="flex-row items-center justify-around rounded-2xl border border-slate-200 bg-surface px-1.5 py-1.5 shadow-lg dark:border-slate-800 dark:bg-surface-dark">
        {/* Tab 1: Home */}
        <Pressable
          onPress={() => router.navigate('/(tabs)/home')}
          className="min-h-[44px] min-w-[48px] flex-1 items-center justify-center rounded-xl py-1"
        >
          <Home
            size={20}
            color={activeRouteName === 'home' ? activeColor : inactiveColor}
          />
          <Text
            className={`mt-0.5 text-[10px] ${
              activeRouteName === 'home'
                ? 'font-bold text-emerald-accent dark:text-emerald-bright'
                : 'font-medium text-slate-500 dark:text-slate-400'
            }`}
          >
            Home
          </Text>
        </Pressable>

        {/* Tab 2: Role Dashboard or Tutors */}
        <Pressable
          onPress={handleSecondTabPress}
          className="min-h-[44px] min-w-[48px] flex-1 items-center justify-center rounded-xl py-1"
        >
          {isAuthenticated ? (
            <BookOpen
              size={20}
              color={isSecondTabActive ? activeColor : inactiveColor}
            />
          ) : (
            <GraduationCap
              size={20}
              color={isSecondTabActive ? activeColor : inactiveColor}
            />
          )}
          <Text
            className={`mt-0.5 text-[10px] ${
              isSecondTabActive
                ? 'font-bold text-emerald-accent dark:text-emerald-bright'
                : 'font-medium text-slate-500 dark:text-slate-400'
            }`}
          >
            {secondTabLabel}
          </Text>
        </Pressable>

        {/* Center Quick Action Button */}
        <Pressable
          onPress={handleCenterAction}
          accessibilityLabel={
            isAuthenticated ? 'Quick Create Action' : 'Browse Tutors'
          }
          className="-mt-4 h-12 w-12 items-center justify-center rounded-full border-2 border-canvas bg-emerald-accent shadow-md active:scale-95 dark:border-canvas-dark"
        >
          {isAuthenticated && isAdmin ? (
            <ShieldCheck size={22} color="#090d16" />
          ) : isAuthenticated ? (
            <Plus size={24} color="#090d16" />
          ) : (
            <Compass size={22} color="#090d16" />
          )}
        </Pressable>

        {/* Tab 3: Marketplace Board */}
        <Pressable
          onPress={() => router.navigate('/(tabs)/marketplace')}
          className="min-h-[44px] min-w-[48px] flex-1 items-center justify-center rounded-xl py-1"
        >
          <ShoppingBag
            size={20}
            color={activeRouteName === 'marketplace' ? activeColor : inactiveColor}
          />
          <Text
            className={`mt-0.5 text-[10px] ${
              activeRouteName === 'marketplace'
                ? 'font-bold text-emerald-accent dark:text-emerald-bright'
                : 'font-medium text-slate-500 dark:text-slate-400'
            }`}
          >
            Board
          </Text>
        </Pressable>

        {/* Tab 4: Profile / Account */}
        <Pressable
          onPress={() => router.navigate('/(tabs)/profile')}
          className="min-h-[44px] min-w-[48px] flex-1 items-center justify-center rounded-xl py-1"
        >
          <User
            size={20}
            color={activeRouteName === 'profile' ? activeColor : inactiveColor}
          />
          <Text
            className={`mt-0.5 text-[10px] ${
              activeRouteName === 'profile'
                ? 'font-bold text-emerald-accent dark:text-emerald-bright'
                : 'font-medium text-slate-500 dark:text-slate-400'
            }`}
          >
            {isAuthenticated ? 'Profile' : 'Account'}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
