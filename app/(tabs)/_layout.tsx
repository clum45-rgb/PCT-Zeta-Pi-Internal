import { useWindowDimensions } from 'react-native';
import { Tabs } from 'expo-router';
import Feather from '@expo/vector-icons/Feather';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../../lib/theme';
import { useProfile } from '../../lib/use-profile';

export default function TabsLayout() {
  const { isAdmin, isExec, loading } = useProfile();
  const showOverview = !loading && isExec;
  const showAdmin = !loading && isAdmin;
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const mobile = width < 768;

  return (
    <Tabs
      safeAreaInsets={mobile ? { bottom: 0 } : undefined}
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.purplePrimary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarItemStyle: mobile
          ? { overflow: 'visible', padding: 0 }
          : undefined,
        tabBarLabelStyle: mobile
          ? { fontSize: 12, marginTop: 2, overflow: 'visible' }
          : undefined,
        tabBarStyle: mobile
          ? {
              backgroundColor: colors.surfaceCard,
              borderRadius: 18,
              borderTopWidth: 0,
              height: 64,
              marginBottom: Math.max(insets.bottom, 12) + 6,
              marginHorizontal: 14,
              overflow: 'visible',
            }
          : { backgroundColor: colors.surfaceCard },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, size }) => (
            <Feather
              color={color}
              name="home"
              size={mobile ? size + 2 : size}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="events"
        options={{
          title: 'Events',
          tabBarIcon: ({ color, size }) => (
            <Feather
              color={color}
              name="calendar"
              size={mobile ? size + 2 : size}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="tasks"
        options={{
          title: 'Tasks',
          tabBarIcon: ({ color, size }) => (
            <Feather
              color={color}
              name="check-square"
              size={mobile ? size + 2 : size}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="overview"
        options={{
          title: 'Overview',
          href: showOverview ? undefined : null,
          tabBarIcon: ({ color, size }) => (
            <Feather
              color={color}
              name="bar-chart-2"
              size={mobile ? size + 2 : size}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="admin"
        options={{
          title: 'Admin',
          href: showAdmin ? undefined : null,
          tabBarIcon: ({ color, size }) => (
            <Feather
              color={color}
              name="shield"
              size={mobile ? size + 2 : size}
            />
          ),
        }}
      />
      <Tabs.Screen name="profile" options={{ href: null }} />
    </Tabs>
  );
}
