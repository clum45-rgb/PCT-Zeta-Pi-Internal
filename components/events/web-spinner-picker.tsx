import { useEffect, useRef, useState, type ComponentRef } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { colors } from '../../lib/theme';

const ROW = 36;
const PAD_ROWS = 2;
const YEAR_START = 2020;
const YEAR_END = 2040;

const MONTHS = Array.from({ length: 12 }, (_, month) =>
  new Date(2026, month, 1).toLocaleDateString('en-US', { month: 'long' })
);
const HOURS = Array.from({ length: 12 }, (_, hour) => String(hour + 1));
const MINUTES = Array.from({ length: 60 }, (_, minute) =>
  String(minute).padStart(2, '0')
);
const PERIODS = ['AM', 'PM'];

type PickerMode = 'date' | 'time';

type WebSpinnerPickerProps = {
  mode: PickerMode;
  value: Date;
  onChange: (next: Date) => void;
};

function daysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate();
}

function withDate(base: Date, year: number, month: number, day: number) {
  const next = new Date(base);
  next.setFullYear(year, month, Math.min(day, daysInMonth(year, month)));
  return next;
}

function withTime(base: Date, hour12: number, minute: number, isPm: boolean) {
  const next = new Date(base);
  next.setHours((hour12 % 12) + (isPm ? 12 : 0), minute, 0, 0);
  return next;
}

function yearOptions(selected: number) {
  const start = Math.min(YEAR_START, selected);
  const end = Math.max(YEAR_END, selected);
  return Array.from({ length: end - start + 1 }, (_, index) =>
    String(start + index)
  );
}

function WheelColumn({
  items,
  selectedIndex,
  onSelect,
  flex = 1,
}: {
  items: string[];
  selectedIndex: number;
  onSelect: (index: number) => void;
  flex?: number;
}) {
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const dragging = useRef(false);
  const programmatic = useRef(false);
  const laidOut = useRef(false);
  const settleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [activeIndex, setActiveIndex] = useState(selectedIndex);

  function scrollToIndex(index: number) {
    programmatic.current = true;
    scrollRef.current?.scrollTo({ y: index * ROW, animated: false });
    setTimeout(() => {
      programmatic.current = false;
    }, 60);
  }

  useEffect(() => {
    setActiveIndex(selectedIndex);
    if (!dragging.current) {
      scrollToIndex(selectedIndex);
    }
  }, [items.length, selectedIndex]);

  useEffect(() => {
    return () => {
      if (settleTimer.current) {
        clearTimeout(settleTimer.current);
      }
    };
  }, []);

  function indexFromOffset(offset: number) {
    return Math.max(
      0,
      Math.min(items.length - 1, Math.round(offset / ROW))
    );
  }

  function settle(offset: number) {
    const index = indexFromOffset(offset);
    dragging.current = false;
    setActiveIndex(index);
    if (Math.abs(offset - index * ROW) > 1) {
      scrollToIndex(index);
    }
    if (index !== selectedIndex) {
      onSelect(index);
    }
  }

  return (
    <ScrollView
      contentContainerStyle={styles.columnContent}
      decelerationRate="fast"
      onLayout={() => {
        if (laidOut.current || dragging.current) {
          return;
        }
        laidOut.current = true;
        scrollToIndex(selectedIndex);
      }}
      onScroll={(event) => {
        if (programmatic.current) {
          return;
        }
        const offset = event.nativeEvent.contentOffset.y;
        setActiveIndex(indexFromOffset(offset));
        if (settleTimer.current) {
          clearTimeout(settleTimer.current);
        }
        settleTimer.current = setTimeout(() => settle(offset), 90);
      }}
      onScrollBeginDrag={() => {
        dragging.current = true;
      }}
      ref={scrollRef}
      scrollEventThrottle={16}
      showsVerticalScrollIndicator={false}
      snapToInterval={ROW}
      style={{ flex }}
    >
      {items.map((label, index) => {
        const distance = Math.abs(index - activeIndex);
        return (
          <Pressable
            key={`${label}-${index}`}
            onPress={() => {
              dragging.current = false;
              setActiveIndex(index);
              scrollRef.current?.scrollTo({ y: index * ROW, animated: true });
              if (index !== selectedIndex) {
                onSelect(index);
              }
            }}
            style={styles.row}
          >
            <Text
              style={[
                styles.option,
                distance === 0
                  ? styles.optionSelected
                  : distance === 1
                    ? styles.optionNear
                    : styles.optionFar,
              ]}
            >
              {label}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

export function WebSpinnerPicker({
  mode,
  value,
  onChange,
}: WebSpinnerPickerProps) {
  const years = yearOptions(value.getFullYear());

  return (
    <View style={styles.frame}>
      <View pointerEvents="none" style={styles.band} />
      {mode === 'date' ? (
        <View style={styles.columns}>
          <WheelColumn
            flex={1.5}
            items={MONTHS}
            onSelect={(index) =>
              onChange(
                withDate(
                  value,
                  value.getFullYear(),
                  index,
                  value.getDate()
                )
              )
            }
            selectedIndex={value.getMonth()}
          />
          <WheelColumn
            items={Array.from(
              { length: daysInMonth(value.getFullYear(), value.getMonth()) },
              (_, day) => String(day + 1)
            )}
            onSelect={(index) =>
              onChange(
                withDate(
                  value,
                  value.getFullYear(),
                  value.getMonth(),
                  index + 1
                )
              )
            }
            selectedIndex={value.getDate() - 1}
          />
          <WheelColumn
            items={years}
            onSelect={(index) =>
              onChange(
                withDate(
                  value,
                  Number(years[index]),
                  value.getMonth(),
                  value.getDate()
                )
              )
            }
            selectedIndex={Math.max(0, years.indexOf(String(value.getFullYear())))}
          />
        </View>
      ) : (
        <View style={styles.columns}>
          <WheelColumn
            items={HOURS}
            onSelect={(index) =>
              onChange(
                withTime(
                  value,
                  index + 1,
                  value.getMinutes(),
                  value.getHours() >= 12
                )
              )
            }
            selectedIndex={(value.getHours() % 12 || 12) - 1}
          />
          <WheelColumn
            items={MINUTES}
            onSelect={(index) =>
              onChange(
                withTime(
                  value,
                  value.getHours() % 12 || 12,
                  index,
                  value.getHours() >= 12
                )
              )
            }
            selectedIndex={value.getMinutes()}
          />
          <WheelColumn
            items={PERIODS}
            onSelect={(index) =>
              onChange(
                withTime(
                  value,
                  value.getHours() % 12 || 12,
                  value.getMinutes(),
                  index === 1
                )
              )
            }
            selectedIndex={value.getHours() >= 12 ? 1 : 0}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    height: ROW * 5,
    justifyContent: 'center',
    marginBottom: 8,
  },
  band: {
    backgroundColor: colors.chipBg,
    borderRadius: 8,
    height: ROW,
    left: 0,
    position: 'absolute',
    right: 0,
    top: PAD_ROWS * ROW,
  },
  columns: {
    flex: 1,
    flexDirection: 'row',
  },
  columnContent: {
    paddingVertical: PAD_ROWS * ROW,
  },
  row: {
    alignItems: 'center',
    height: ROW,
    justifyContent: 'center',
  },
  option: {
    fontSize: 18,
  },
  optionSelected: {
    color: colors.textPrimary,
    fontWeight: '600',
  },
  optionNear: {
    color: colors.textSecondary,
  },
  optionFar: {
    color: colors.textMuted,
  },
});
