import { useState } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import DateTimePicker, {
  type DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import Feather from '@expo/vector-icons/Feather';
import { formatPickerDate, formatPickerTime } from '../../lib/dates';
import { colors, radii, type } from '../../lib/theme';
import { useViewport } from '../../lib/viewport';
import { WebSpinnerPicker } from './web-spinner-picker';

type PickerMode = 'date' | 'time';

type EventDateTimeFieldsProps = {
  date: Date | null;
  time?: Date | null;
  showTime?: boolean;
  dateLabel?: string;
  onChangeDate: (date: Date) => void;
  onChangeTime?: (time: Date) => void;
};

export function EventDateTimeFields({
  date,
  time = null,
  showTime = true,
  dateLabel = 'Date',
  onChangeDate,
  onChangeTime,
}: EventDateTimeFieldsProps) {
  const { compact } = useViewport();
  const [mode, setMode] = useState<PickerMode | null>(null);
  const pickerValue =
    mode === 'time' ? (time ?? new Date()) : (date ?? new Date());

  function openPicker(next: PickerMode) {
    const now = new Date();
    if (next === 'date' && !date) {
      onChangeDate(now);
    }
    if (next === 'time' && !time) {
      onChangeTime?.(now);
    }
    setMode(next);
  }

  function handleChange(event: DateTimePickerEvent, selected?: Date) {
    if (Platform.OS === 'android') {
      setMode(null);
      if (event.type !== 'set' || !selected) {
        return;
      }
    }

    if (!selected || !mode) {
      return;
    }

    if (mode === 'date') {
      onChangeDate(selected);
    } else {
      onChangeTime?.(selected);
    }
  }

  return (
    <View style={[styles.row, compact ? styles.rowStacked : null]}>
      <View style={showTime ? styles.half : styles.full}>
        <Text style={styles.label}>{dateLabel}</Text>
        <Pressable
          accessibilityLabel="Choose date"
          onPress={() => openPicker('date')}
          style={styles.field}
        >
          <Text
            style={date ? styles.value : styles.placeholder}
            numberOfLines={1}
          >
            {date ? formatPickerDate(date) : 'Select date'}
          </Text>
          <Feather color={colors.textMuted} name="calendar" size={16} />
        </Pressable>
      </View>
      {showTime ? (
        <View style={styles.half}>
          <Text style={styles.label}>Time</Text>
          <Pressable
            accessibilityLabel="Choose time"
            onPress={() => openPicker('time')}
            style={styles.field}
          >
            <Text
              style={time ? styles.value : styles.placeholder}
              numberOfLines={1}
            >
              {time ? formatPickerTime(time) : 'Select time'}
            </Text>
            <Feather color={colors.textMuted} name="clock" size={16} />
          </Pressable>
        </View>
      ) : null}
      {mode && Platform.OS === 'android' ? (
        <DateTimePicker
          mode={mode}
          onChange={handleChange}
          value={pickerValue}
        />
      ) : null}
      {Platform.OS !== 'android' ? (
        <Modal
          animationType="fade"
          onRequestClose={() => setMode(null)}
          transparent
          visible={mode !== null}
        >
          <View style={styles.overlay}>
            <Pressable onPress={() => setMode(null)} style={styles.backdrop} />
            <View style={styles.sheet}>
              {mode ? (
                Platform.OS === 'web' ? (
                  <WebSpinnerPicker
                    mode={mode}
                    onChange={(selected) => {
                      if (mode === 'date') {
                        onChangeDate(selected);
                      } else {
                        onChangeTime?.(selected);
                      }
                    }}
                    value={pickerValue}
                  />
                ) : (
                  <DateTimePicker
                    display="spinner"
                    mode={mode}
                    onChange={handleChange}
                    value={pickerValue}
                  />
                )
              ) : null}
              <Pressable onPress={() => setMode(null)} style={styles.done}>
                <Text style={styles.doneLabel}>Done</Text>
              </Pressable>
            </View>
          </View>
        </Modal>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  rowStacked: {
    flexDirection: 'column',
  },
  half: {
    flex: 1,
  },
  full: {
    flex: 1,
  },
  label: {
    color: colors.textMuted,
    ...type.sectionLabel,
    marginBottom: 8,
  },
  field: {
    alignItems: 'center',
    backgroundColor: colors.surfacePage,
    borderColor: colors.borderDefault,
    borderRadius: radii.input,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  value: {
    color: colors.textPrimary,
    flex: 1,
    ...type.body,
  },
  placeholder: {
    color: colors.textMuted,
    flex: 1,
    ...type.body,
  },
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    backgroundColor: 'rgba(17, 24, 39, 0.45)',
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  sheet: {
    backgroundColor: colors.surfaceCard,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    paddingBottom: 24,
    paddingHorizontal: 16,
    paddingTop: 12,
    zIndex: 1,
  },
  done: {
    alignItems: 'center',
    backgroundColor: colors.purplePrimary,
    borderRadius: radii.button,
    marginTop: 8,
    paddingVertical: 12,
  },
  doneLabel: {
    color: colors.textOnPurple,
    fontSize: 15,
    fontWeight: '500',
  },
});
