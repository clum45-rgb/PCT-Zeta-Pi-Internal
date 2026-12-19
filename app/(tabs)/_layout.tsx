import { Tabs } from 'expo-router';
import Feather from '@expo/vector-icons/Feather';
import { colors } from '../../lib/theme';
import { useProfile } from '../../lib/use-profile';
import { useViewport } from '../../lib/viewport';

const TAB_BAR_HEIGHT = 72;
const TAB_BAR_BOTTOM_GAP = 10;

export default function TabsLayout() {
  const { isAdmin, isExec, loading } = useProfile();
  const showOverview = !loading && isExec;
  const showAdmin = !loading && isAdmin;
  const { contentWidth } = useViewport();
  const mobile = contentWidth < 768;

  return (
    <Tabs
      safeAreaInsets={mobile ? { bottom: 0 } : undefined}
      screenOptions={{
        headerShown: false,
        sceneStyle: {
          backgroundColor: colors.surfacePage,
          paddingBottom: mobile ? TAB_BAR_HEIGHT + TAB_BAR_BOTTOM_GAP : 0,
        },
        tabBarActiveTintColor: colors.purplePrimary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarItemStyle: mobile
          ? {
              alignItems: 'center',
              justifyContent: 'center',
              paddingHorizontal: 4,
              paddingVertical: 6,
            }
          : undefined,
        tabBarLabelStyle: mobile
          ? { fontSize: 11, lineHeight: 14, marginTop: 2 }
          : undefined,
        tabBarStyle: mobile
          ? {
              backgroundColor: colors.surfaceCard,
              borderRadius: 18,
              borderTopWidth: 0,
              bottom: TAB_BAR_BOTTOM_GAP,
              height: TAB_BAR_HEIGHT,
              left: 14,
              overflow: 'hidden',
              paddingBottom: 0,
              paddingTop: 0,
              position: 'absolute',
              right: 14,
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
              size={size}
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
              size={size}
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
              size={size}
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
              size={size}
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
              size={size}
            />
          ),
        }}
      />
      <Tabs.Screen name="profile" options={{ href: null }} />
    </Tabs>
  );
}
