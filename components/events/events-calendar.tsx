import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import {
  buildMonthGrid,
  chunkWeeks,
  formatMonthTitle,
  isSameMonth,
  monthFromDateKey,
  WEEKDAY_LABELS,
  type CalendarItem,
  type CalendarMonth,
} from '../../lib/calendar';
import { colors, radii, spacing, type } from '../../lib/theme';

type EventsCalendarProps = {
  displayMonth: CalendarMonth;
  selectedDate: string;
  todayKey: string;
  itemsByDate: Map<string, CalendarItem[]>;
  split: boolean;
  onSelectDate: (dateKey: string) => void;
  onChangeMonth: (delta: number) => void;
  onPressToday: () => void;
};

const MAX_WIDE_PILLS = 2;

export function EventsCalendar({
  displayMonth,
  selectedDate,
  todayKey,
  itemsByDate,
  split,
  onSelectDate,
  onChangeMonth,
  onPressToday,
}: EventsCalendarProps) {
  const weeks = useMemo(
    () => chunkWeeks(buildMonthGrid(displayMonth)),
    [displayMonth]
  );
  const todayMonth = useMemo(() => monthFromDateKey(todayKey), [todayKey]);
  const isAtToday =
    selectedDate === todayKey && isSameMonth(displayMonth, todayMonth);

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.navGroup}>
          <Pressable
            accessibilityLabel="Previous month"
            accessibilityRole="button"
            hitSlop={8}
            onPress={() => onChangeMonth(-1)}
            style={styles.navButton}
          >
            <Feather color={colors.textPrimary} name="chevron-left" size={20} />
          </Pressable>
          <Text numberOfLines={1} style={styles.monthTitle}>
            {formatMonthTitle(displayMonth)}
          </Text>
          <Pressable
            accessibilityLabel="Next month"
            accessibilityRole="button"
            hitSlop={8}
            onPress={() => onChangeMonth(1)}
            style={styles.navButton}
          >
            <Feather
              color={colors.textPrimary}
              name="chevron-right"
              size={20}
            />
          </Pressable>
        </View>
        <Pressable
          accessibilityLabel="Jump to today"
          accessibilityRole="button"
          accessibilityState={{ disabled: isAtToday }}
          disabled={isAtToday}
          hitSlop={6}
          onPress={onPressToday}
          style={[
            styles.todayButton,
            isAtToday ? styles.todayButtonDisabled : null,
          ]}
        >
          <Text
            style={[
              styles.todayLabel,
              isAtToday ? styles.todayLabelDisabled : null,
            ]}
          >
            Today
          </Text>
        </Pressable>
      </View>

      <View style={styles.weekdayRow}>
        {WEEKDAY_LABELS.map((label) => (
          <View key={label} style={styles.weekdayCell}>
            <Text style={styles.weekdayLabel}>{label}</Text>
          </View>
        ))}
      </View>

      <View style={styles.grid}>
        {weeks.map((week) => (
          <View key={week[0].dateKey} style={styles.weekRow}>
            {week.map((cell) => {
              const items = itemsByDate.get(cell.dateKey) ?? [];
              const selected = cell.dateKey === selectedDate;
              const isToday = cell.dateKey === todayKey;
              const hasEvent = items.some((item) => item.kind === 'event');
              const hasTask = items.some((item) => item.kind === 'task');

              return (
                <Pressable
                  accessibilityLabel={`${cell.dateKey}, ${items.length} ${items.length === 1 ? 'item' : 'items'}`}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  key={cell.dateKey}
                  onPress={() => onSelectDate(cell.dateKey)}
                  style={[
                    styles.cell,
                    split ? styles.cellWide : styles.cellCompact,
                    split && selected ? styles.cellWideSelected : null,
                  ]}
                >
                  <View
                    style={[
                      styles.dayBadge,
                      split ? styles.dayBadgeWide : null,
                      selected
                        ? styles.dayBadgeSelected
                        : isToday
                          ? styles.dayBadgeToday
                          : null,
                    ]}
                  >
                    <Text
                      style={[
                        styles.dayNumber,
                        !cell.inCurrentMonth && !selected
                          ? styles.dayNumberOutside
                          : null,
                        isToday && !selected ? styles.dayNumberToday : null,
                        selected ? styles.dayNumberSelected : null,
                      ]}
                    >
                      {cell.dayNumber}
                    </Text>
                  </View>

                  {split ? (
                    <View
                      style={[
                        styles.pillList,
                        !cell.inCurrentMonth ? styles.outsideContent : null,
                      ]}
                    >
                      {items.slice(0, MAX_WIDE_PILLS).map((item) => {
                        if (item.kind === 'event') {
                          return (
                            <View
                              key={`e-${item.event.id}`}
                              style={[styles.pill, styles.pillEvent]}
                            >
                              <Text
                                numberOfLines={1}
                                style={[styles.pillText, styles.pillEventText]}
                              >
                                {item.event.title}
                              </Text>
                            </View>
                          );
                        }
                        return (
                          <View
                            key={`t-${item.task.id}`}
                            style={[styles.pill, styles.pillTask]}
                          >
                            <Text
                              numberOfLines={1}
                              style={[styles.pillText, styles.pillTaskText]}
                            >
                              {item.task.title}
                            </Text>
                          </View>
                        );
                      })}
                      {items.length > MAX_WIDE_PILLS ? (
                        <Text numberOfLines={1} style={styles.moreLabel}>
                          +{items.length - MAX_WIDE_PILLS} more
                        </Text>
                      ) : null}
                    </View>
                  ) : (
                    <View
                      style={[
                        styles.dotRow,
                        !cell.inCurrentMonth ? styles.outsideContent : null,
                      ]}
                    >
                      {hasEvent ? (
                        <View style={[styles.dot, styles.dotEvent]} />
                      ) : null}
                      {hasTask ? (
                        <View style={[styles.dot, styles.dotTask]} />
                      ) : null}
                    </View>
                  )}
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>

      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, styles.dotEvent]} />
          <Text style={styles.legendLabel}>Event</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, styles.dotTask]} />
          <Text style={styles.legendLabel}>Task</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surfaceCard,
    borderColor: colors.borderDefault,
    borderRadius: radii.card,
    borderWidth: StyleSheet.hairlineWidth,
    padding: spacing.card,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  navGroup: {
    alignItems: 'center',
    flexDirection: 'row',
    flexShrink: 1,
    gap: 4,
    minWidth: 0,
  },
  navButton: {
    alignItems: 'center',
    borderRadius: 8,
    height: 32,
    justifyContent: 'center',
    width: 28,
  },
  monthTitle: {
    color: colors.textPrimary,
    flexShrink: 1,
    fontSize: 16,
    fontWeight: '500',
    paddingHorizontal: 2,
  },
  todayButton: {
    borderColor: colors.purplePrimary,
    borderRadius: radii.chip,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  todayButtonDisabled: {
    backgroundColor: colors.surfaceCardAlt,
    borderColor: colors.borderDefault,
  },
  todayLabel: {
    color: colors.purplePrimary,
    fontSize: 12,
    fontWeight: '500',
  },
  todayLabelDisabled: {
    color: colors.textMuted,
  },
  weekdayRow: {
    flexDirection: 'row',
    marginBottom: 6,
  },
  weekdayCell: {
    alignItems: 'center',
    flex: 1,
  },
  weekdayLabel: {
    color: colors.textMuted,
    ...type.sectionLabel,
  },
  grid: {
    gap: 2,
  },
  weekRow: {
    flexDirection: 'row',
  },
  cell: {
    flex: 1,
    minWidth: 0,
  },
  cellCompact: {
    alignItems: 'center',
    borderRadius: 10,
    minHeight: 44,
    paddingVertical: 4,
  },
  cellWide: {
    alignItems: 'stretch',
    backgroundColor: colors.surfaceCard,
    borderColor: colors.surfaceCardAlt,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    margin: 1,
    minHeight: 82,
    padding: 4,
  },
  cellWideSelected: {
    backgroundColor: colors.surfacePage,
    borderColor: colors.purplePrimary,
  },
  dayBadge: {
    alignItems: 'center',
    borderRadius: 14,
    height: 28,
    justifyContent: 'center',
    width: 28,
  },
  dayBadgeWide: {
    borderRadius: 12,
    height: 24,
    width: 24,
  },
  dayBadgeToday: {
    backgroundColor: colors.surfaceCardAlt,
    borderColor: colors.purplePrimary,
    borderWidth: 1.5,
  },
  dayBadgeSelected: {
    backgroundColor: colors.purplePrimary,
  },
  dayNumber: {
    color: colors.textPrimary,
    fontSize: 13,
    fontWeight: '400',
  },
  dayNumberOutside: {
    color: colors.textMuted,
    opacity: 0.45,
  },
  dayNumberToday: {
    color: colors.purplePrimary,
    fontWeight: '500',
  },
  dayNumberSelected: {
    color: colors.textOnPurple,
    fontWeight: '500',
  },
  dotRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 3,
    height: 8,
    justifyContent: 'center',
    marginTop: 3,
  },
  dot: {
    borderRadius: 3,
    height: 5,
    width: 5,
  },
  dotEvent: {
    backgroundColor: colors.purplePrimary,
  },
  dotTask: {
    backgroundColor: colors.goldAccent,
  },
  pillList: {
    gap: 2,
    marginTop: 3,
  },
  pill: {
    borderRadius: 4,
    paddingHorizontal: 4,
    paddingVertical: 1,
  },
  pillEvent: {
    backgroundColor: 'rgba(46, 32, 101, 0.1)',
  },
  pillTask: {
    backgroundColor: colors.warningBg,
  },
  pillText: {
    fontSize: 10,
    fontWeight: '500',
  },
  pillEventText: {
    color: colors.purplePrimary,
  },
  pillTaskText: {
    color: colors.warningText,
  },
  moreLabel: {
    color: colors.textMuted,
    fontSize: 10,
    paddingHorizontal: 2,
  },
  outsideContent: {
    opacity: 0.45,
  },
  legend: {
    alignItems: 'center',
    borderTopColor: colors.surfaceCardAlt,
    borderTopWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    marginTop: 12,
    paddingTop: 10,
  },
  legendItem: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 6,
  },
  legendDot: {
    borderRadius: 4,
    height: 8,
    width: 8,
  },
  legendLabel: {
    color: colors.textSecondary,
    ...type.meta,
  },
});
