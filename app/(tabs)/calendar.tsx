import { useCallback, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { CalendarAgenda, EventsCalendar } from '../../components/events';
import { BrandHeader } from '../../components/ui';
import { useAuth } from '../../lib/auth-context';
import {
  buildCalendarIndex,
  isSameMonth,
  monthFromDateKey,
  shiftMonth,
  type CalendarMonth,
} from '../../lib/calendar';
import { startOfToday } from '../../lib/dates';
import { colors, spacing, type } from '../../lib/theme';
import { useAllEvents } from '../../lib/use-all-events';
import { useTasks } from '../../lib/use-tasks';
import {
  CALENDAR_MAX_WIDTH,
  CONTENT_MAX_WIDTH,
  useFrameWidth,
  useViewport,
} from '../../lib/viewport';

export default function CalendarScreen() {
  const { session, ready } = useAuth();
  const { events, pastEvents, error, loading } = useAllEvents();
  const {
    incomplete,
    completed,
    error: tasksError,
    loading: tasksLoading,
    toggleComplete,
  } = useTasks(session?.user.id);
  const { split } = useViewport();
  const { setMaxWidth } = useFrameWidth();
  const todayKey = startOfToday();
  const [selectedDate, setSelectedDate] = useState<string>(() =>
    startOfToday()
  );
  const [displayMonth, setDisplayMonth] = useState<CalendarMonth>(() =>
    monthFromDateKey(startOfToday())
  );
  const router = useRouter();

  useFocusEffect(
    useCallback(() => {
      setMaxWidth(CALENDAR_MAX_WIDTH);
      return () => {
        setMaxWidth(CONTENT_MAX_WIDTH);
      };
    }, [setMaxWidth])
  );

  const itemsByDate = useMemo(
    () =>
      buildCalendarIndex(
        [...events, ...pastEvents],
        [...incomplete, ...completed]
      ),
    [events, pastEvents, incomplete, completed]
  );

  const selectedItems = itemsByDate.get(selectedDate) ?? [];
  const calendarError = error ?? tasksError;
  const calendarLoading = (loading || tasksLoading) && itemsByDate.size === 0;

  function handleSelectDate(dateKey: string) {
    setSelectedDate(dateKey);
    const targetMonth = monthFromDateKey(dateKey);
    if (!isSameMonth(targetMonth, displayMonth)) {
      setDisplayMonth(targetMonth);
    }
  }

  function handleChangeMonth(delta: number) {
    setDisplayMonth((current) => shiftMonth(current, delta));
  }

  function handlePressToday() {
    const today = startOfToday();
    setSelectedDate(today);
    setDisplayMonth(monthFromDateKey(today));
  }

  if (!ready || !session) {
    return null;
  }

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <BrandHeader subtitle="Events & tasks" title="Calendar" />
      <ScrollView contentContainerStyle={styles.list}>
        {calendarError ? (
          <Text style={styles.error}>{calendarError}</Text>
        ) : null}
        {calendarLoading ? (
          <Text style={styles.muted}>Loading calendar…</Text>
        ) : (
          <View style={split ? styles.calendarSplit : styles.calendarStacked}>
            <View style={split ? styles.calendarPane : undefined}>
              <EventsCalendar
                displayMonth={displayMonth}
                itemsByDate={itemsByDate}
                onChangeMonth={handleChangeMonth}
                onPressToday={handlePressToday}
                onSelectDate={handleSelectDate}
                selectedDate={selectedDate}
                split={split}
                todayKey={todayKey}
              />
            </View>
            <View style={split ? styles.agendaPane : undefined}>
              <CalendarAgenda
                items={selectedItems}
                onPressEvent={(eventId) =>
                  router.push({
                    pathname: '/event/[id]',
                    params: { id: eventId },
                  })
                }
                onPressTask={(taskId) =>
                  router.push({
                    pathname: '/task/[id]',
                    params: { id: taskId },
                  })
                }
                onToggleTask={toggleComplete}
                selectedDate={selectedDate}
                todayKey={todayKey}
              />
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.surfacePage,
    flex: 1,
  },
  list: {
    paddingBottom: 32,
    paddingHorizontal: spacing.screen,
    paddingTop: 16,
  },
  calendarStacked: {
    gap: 16,
  },
  calendarSplit: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: 20,
  },
  calendarPane: {
    flex: 1.2,
    minWidth: 0,
  },
  agendaPane: {
    flex: 0.8,
    minWidth: 0,
  },
  muted: {
    color: colors.textMuted,
    ...type.body,
    paddingVertical: 8,
  },
  error: {
    color: colors.destructiveText,
    ...type.body,
    paddingVertical: 8,
  },
});
