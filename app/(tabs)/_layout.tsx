import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import React from 'react';

import { HapticTab } from '@/components/haptic-tab';
import { getTranslation } from '@/constants/translations';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useLanguage } from '@/hooks/use-language';

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { language } = useLanguage();
  const t = (key: keyof typeof getTranslation) => getTranslation(language, key);

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#0066FF',
        tabBarInactiveTintColor: isDark ? '#666' : '#999',
        headerShown: false,
        tabBarButton: HapticTab,
        tabBarStyle: {
          backgroundColor: isDark ? '#1a1a1a' : '#fff',
          borderTopColor: isDark ? '#333' : '#eee',
          borderTopWidth: 1,
          paddingBottom: 8,
          paddingTop: 8,
        },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: t('home' as any),
          tabBarIcon: ({ color }) => <MaterialCommunityIcons size={24} name="home" color={color} />,
        }}
      />
      <Tabs.Screen
        name="markets"
        options={{
          title: t('markets' as any),
          tabBarIcon: ({ color }) => <MaterialCommunityIcons size={24} name="chart-line" color={color} />,
        }}
      />
      <Tabs.Screen
        name="trade"
        options={{
          title: t('trade' as any),
          tabBarIcon: ({ color }) => <MaterialCommunityIcons size={24} name="swap-horizontal" color={color} />,
        }}
      />
      <Tabs.Screen
        name="portfolio"
        options={{
          title: t('portfolio' as any),
          tabBarIcon: ({ color }) => <MaterialCommunityIcons size={24} name="wallet" color={color} />,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: t('settings' as any),
          tabBarIcon: ({ color }) => <MaterialCommunityIcons size={24} name="cog" color={color} />,
        }}
      />
      <Tabs.Screen
        name="news"
        options={{
          title: t('news' as any),
          tabBarIcon: ({ color }) => <MaterialCommunityIcons size={24} name="newspaper" color={color} />,
        }}
      />
      <Tabs.Screen
        name="tools"
        options={{
          title: 'Tools',
          tabBarIcon: ({ color }) => <MaterialCommunityIcons size={24} name="toolbox" color={color} />,
        }}
      />
      <Tabs.Screen
        name="compare"
        options={{
          href: null,
          title: 'Compare',
        }}
      />
      <Tabs.Screen
        name="prediction"
        options={{
          href: null,
          title: 'Prediction',
        }}
      />
      <Tabs.Screen
        name="calculator"
        options={{
          href: null,
          title: 'Calculator',
        }}
      />
      <Tabs.Screen
        name="converter"
        options={{
          href: null,
          title: 'Converter',
        }}
      />
      <Tabs.Screen
        name="charts"
        options={{
          href: null,
          title: 'Charts',
        }}
      />
    </Tabs>
  );
}
