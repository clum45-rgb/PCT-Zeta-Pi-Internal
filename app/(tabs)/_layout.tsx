import { Tabs } from 'expo-router';
import Feather from '@expo/vector-icons/Feather';
import { useAuth } from '../../lib/auth-context';
import { colors } from '../../lib/theme';
import { useIncompleteTaskCount } from '../../lib/use-incomplete-task-count';
import { useProfile } from '../../lib/use-profile';
import { useTodayCalendarCount } from '../../lib/use-today-calendar-count';
import { useViewport } from '../../lib/viewport';

const TAB_BAR_HEIGHT = 68;
const TAB_BAR_BOTTOM_GAP = 35;

const ALERT_BADGE_STYLE = {
  backgroundColor: colors.destructiveAction,
  color: colors.textOnPurple,
  fontSize: 11,
  fontWeight: '600' as const,
};

function badgeLabel(count: number) {
  if (count <= 0) {
    return undefined;
  }
  return count > 99 ? '99+' : count;
}

export default function TabsLayout() {
  const { isAdmin, isExec, loading } = useProfile();
  const showOverview = !loading && isExec;
  const showAdmin = !loading && isAdmin;
  const { contentWidth } = useViewport();
  const { session } = useAuth();
  const incompleteCount = useIncompleteTaskCount(session?.user.id);
  const todayCalendarCount = useTodayCalendarCount(session?.user.id);
  const mobile = contentWidth < 768;
  const taskBadge = badgeLabel(incompleteCount);
  const calendarBadge = badgeLabel(todayCalendarCount);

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
          title: 'Agenda',
          tabBarBadge: taskBadge,
          tabBarBadgeStyle: ALERT_BADGE_STYLE,
          tabBarIcon: ({ color, size }) => (
            <Feather
              color={color}
              name="list"
              size={size}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="calendar"
        options={{
          title: 'Calendar',
          tabBarBadge: calendarBadge,
          tabBarBadgeStyle: ALERT_BADGE_STYLE,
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
