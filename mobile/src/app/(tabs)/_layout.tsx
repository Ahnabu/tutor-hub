import React from 'react';
import { useColorScheme } from 'react-native';
import { Tabs } from 'expo-router';
import { AppHeaderActions, AppHeaderTitle } from '@/components/AppHeader';
import { FloatingTabBar } from '@/components/FloatingTabBar';

export default function TabsLayout() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  return (
    <Tabs
      tabBar={(props) => <FloatingTabBar {...props} />}
      screenOptions={{
        headerShown: true,
        headerStyle: {
          backgroundColor: isDark ? '#090d16' : '#f8fafc',
        },
        headerShadowVisible: false,
        headerRight: () => <AppHeaderActions />,
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: 'Home',
          headerTitle: () => <AppHeaderTitle />,
        }}
      />
      <Tabs.Screen
        name="teachers"
        options={{
          title: 'Tutors',
          headerTitle: () => <AppHeaderTitle subtitle="Verified Tutors" />,
        }}
      />
      <Tabs.Screen
        name="marketplace"
        options={{
          title: 'Board',
          headerTitle: () => <AppHeaderTitle subtitle="Live Tuition Board" />,
        }}
      />
      <Tabs.Screen
        name="index"
        options={{
          title: 'Tuitions',
          headerTitle: () => <AppHeaderTitle subtitle="My Tuitions" />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          headerTitle: () => <AppHeaderTitle subtitle="Account & Settings" />,
        }}
      />
    </Tabs>
  );
}
