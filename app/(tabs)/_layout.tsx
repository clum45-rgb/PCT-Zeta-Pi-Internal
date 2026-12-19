import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Tabs, useRouter } from 'expo-router';
import { BottomTabBar, type BottomTabBarButtonProps } from 'expo-router/tabs';
import Feather from '@expo/vector-icons/Feather';
import { Avatar, PwaInstallModal } from '../../components/ui';
import { useAuth } from '../../lib/auth-context';
import { colors } from '../../lib/theme';
import {
  IncompleteTaskCountContext,
  useIncompleteTaskCount,
} from '../../lib/use-incomplete-task-count';
import { useProfile } from '../../lib/use-profile';
import { useTodayCalendarCount } from '../../lib/use-today-calendar-count';
import {
  SIDEBAR_WIDTH,
  SPLIT_BREAKPOINT,
  useViewport,
} from '../../lib/viewport';

const TAB_BAR_HEIGHT = 68;
const TAB_BAR_BOTTOM_GAP = 35;

const ALERT_BADGE_STYLE = {
  backgroundColor: colors.destructiveAction,
  color: colors.textOnPurple,
  fontSize: 11,
  fontWeight: '600' as const,
};

const TAB_LABELS: Record<string, string> = {
  index: 'Home',
  events: 'Agenda',
  calendar: 'Calendar',
  overview: 'Overview',
  people: 'People',
  admin: 'Admin',
};

function badgeLabel(count: number) {
  if (count <= 0) {
    return undefined;
  }
  return count > 99 ? '99+' : count;
}

function SidebarTabButton({
  buttonProps,
  label,
}: {
  buttonProps: BottomTabBarButtonProps;
  label: string;
}) {
  const [hovered, setHovered] = useState(false);
  const {
    android_ripple: _ripple,
    children,
    hoverEffect: _hoverEffect,
    href: _href,
    pressOpacity: _pressOpacity,
    ref: _ref,
    style,
    ...rest
  } = buttonProps;
  const selected = Boolean(rest['aria-selected']);

  return (
    <View style={styles.sidebarButtonWrap}>
      <Pressable
        {...rest}
        accessibilityLabel={label}
        onHoverIn={() => setHovered(true)}
        onHoverOut={() => setHovered(false)}
        style={[style, !selected && hovered && styles.sidebarButtonHovered]}
      >
        {children}
      </Pressable>
      {hovered ? (
        <View pointerEvents="none" style={styles.tooltip}>
          <Text numberOfLines={1} style={styles.tooltipText}>
            {label}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

export default function TabsLayout() {
  const { avatarUrl, initials, isAdmin, isExec, isInactive, loading } =
    useProfile();
  const router = useRouter();
  const showOverview = !loading && isExec;
  const showPeople = !loading && !isExec && !isInactive;
  const showAdmin = !loading && isAdmin;
  const { width } = useViewport();
  const { session } = useAuth();
  const incompleteCount = useIncompleteTaskCount(session?.user.id);
  const todayCalendarCount = useTodayCalendarCount(session?.user.id);
  const mobile = width < SPLIT_BREAKPOINT;
  const taskBadge = badgeLabel(incompleteCount);
  const calendarBadge = badgeLabel(todayCalendarCount);

  return (
    <IncompleteTaskCountContext.Provider value={incompleteCount}>
      <Tabs
        safeAreaInsets={mobile ? { bottom: 0 } : undefined}
        tabBar={
          mobile
            ? undefined
            : (props) => {
                const profileActive =
                  props.state.routes[props.state.index]?.name === 'profile';
                return (
                  <View style={styles.sidebar}>
                    <Image
                      accessibilityLabel="PCT Zeta Pi"
                      source={require('../../public/icon.png')}
                      style={styles.sidebarLogo}
                    />
                    <View style={styles.sidebarDivider} />
                    <Pressable
                      accessibilityLabel="Open profile"
                      accessibilityRole="button"
                      onPress={() => router.push('/profile/sheet')}
                      style={({ pressed }) => [
                        styles.sidebarAvatar,
                        profileActive && styles.sidebarAvatarActive,
                        pressed && styles.sidebarAvatarPressed,
                      ]}
                    >
                      <Avatar
                        imageUri={avatarUrl}
                        initials={initials}
                        size={40}
                      />
                    </Pressable>
                    <View style={styles.sidebarDivider} />
                    <BottomTabBar {...props} />
                  </View>
                );
              }
        }
        screenOptions={({ route }) => {
          const hoverLabel = TAB_LABELS[route.name];
          return {
            headerShown: false,
            lazy: false,
            sceneStyle: {
              backgroundColor: colors.surfacePage,
              paddingBottom: mobile ? TAB_BAR_HEIGHT + TAB_BAR_BOTTOM_GAP : 0,
            },
            tabBarActiveTintColor: colors.purplePrimary,
            tabBarButton:
              mobile || !hoverLabel
                ? undefined
                : (buttonProps) => (
                    <SidebarTabButton
                      buttonProps={buttonProps}
                      label={hoverLabel}
                    />
                  ),
            tabBarInactiveTintColor: colors.textMuted,
            tabBarPosition: mobile ? 'bottom' : 'left',
            tabBarVariant: mobile ? 'uikit' : 'material',
            tabBarLabelPosition: mobile ? undefined : 'below-icon',
            tabBarShowLabel: mobile,
            tabBarItemStyle: mobile
              ? {
                  alignItems: 'center',
                  justifyContent: 'center',
                  paddingHorizontal: 4,
                  paddingVertical: 6,
                }
              : {
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginVertical: 4,
                  overflow: 'visible',
                },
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
              : {
                  backgroundColor: 'transparent',
                  borderRightWidth: 0,
                  flex: 1,
                  minWidth: 0,
                  overflow: 'visible',
                  paddingHorizontal: 10,
                  paddingTop: 4,
                  width: SIDEBAR_WIDTH,
                },
          };
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: 'Home',
            tabBarIcon: ({ color, size }) => (
              <Feather color={color} name="home" size={size} />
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
              <Feather color={color} name="list" size={size} />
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
              <Feather color={color} name="calendar" size={size} />
            ),
          }}
        />
        <Tabs.Screen
          name="overview"
          options={{
            title: 'Overview',
            href: showOverview ? undefined : null,
            tabBarIcon: ({ color, size }) => (
              <Feather color={color} name="bar-chart-2" size={size} />
            ),
          }}
        />
        <Tabs.Screen
          name="people"
          options={{
            title: 'People',
            href: showPeople ? undefined : null,
            tabBarIcon: ({ color, size }) => (
              <Feather
                color={typeof color === 'string' ? color : undefined}
                name="users"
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
              <Feather color={color} name="shield" size={size} />
            ),
          }}
        />
        <Tabs.Screen name="profile" options={{ href: null }} />
      </Tabs>
      <PwaInstallModal enabled={Boolean(session) && !loading && !isInactive} />
    </IncompleteTaskCountContext.Provider>
  );
}

const styles = StyleSheet.create({
  sidebar: {
    alignItems: 'center',
    backgroundColor: colors.surfaceCard,
    borderRightColor: colors.borderDefault,
    borderRightWidth: StyleSheet.hairlineWidth,
    overflow: 'visible',
    paddingTop: 16,
    width: SIDEBAR_WIDTH,
    zIndex: 10,
  },
  sidebarLogo: {
    height: 48,
    marginBottom: 12,
    width: 42,
  },
  sidebarAvatar: {
    borderColor: 'transparent',
    borderRadius: 24,
    borderWidth: 2,
    marginBottom: 12,
    padding: 2,
  },
  sidebarAvatarActive: {
    borderColor: colors.purplePrimary,
  },
  sidebarAvatarPressed: {
    opacity: 0.8,
  },
  sidebarButtonHovered: {
    backgroundColor: 'rgba(17, 24, 39, 0.06)',
  },
  sidebarButtonWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'visible',
    position: 'relative',
  },
  sidebarDivider: {
    backgroundColor: colors.borderDefault,
    height: StyleSheet.hairlineWidth,
    marginBottom: 10,
    width: 32,
  },
  tooltip: {
    backgroundColor: colors.purpleDark,
    borderColor: 'rgba(255, 255, 255, 0.14)',
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    left: '100%',
    marginLeft: 12,
    paddingHorizontal: 10,
    paddingVertical: 6,
    position: 'absolute',
    shadowColor: '#000000',
    shadowOffset: { height: 4, width: 0 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    zIndex: 20,
  },
  tooltipText: {
    color: colors.textOnPurple,
    fontSize: 12,
    fontWeight: '600',
  },
});
