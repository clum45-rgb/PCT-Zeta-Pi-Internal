import { useEffect, useState } from 'react';
import {
  Animated,
  Easing,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import type { DressCode, Event, EventWriteInput } from '../../types';
import {
  parseEventDate,
  parseEventTime,
  toEventDateParam,
  toEventTimeParam,
} from '../../lib/dates';
import { colors, radii, spacing, type } from '../../lib/theme';
import { DressCodeControl } from './dress-code-control';
import { EventDateTimeFields } from './event-datetime-fields';
import { EventFormNav } from './event-form-nav';

const THUMB_TRAVEL = 20;

function isDressCode(value: string | null): value is DressCode {
  return (
    value === 'Casual' || value === 'Bus. casual' || value === 'Bus. formal'
  );
}

function AttendanceToggle({
  value,
  onValueChange,
}: {
  value: boolean;
  onValueChange: (value: boolean) => void;
}) {
  const [progress] = useState(() => new Animated.Value(value ? 1 : 0));

  useEffect(() => {
    Animated.timing(progress, {
      toValue: value ? 1 : 0,
      duration: 200,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [progress, value]);

  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      onPress={() => onValueChange(!value)}
    >
      <Animated.View
        style={[
          styles.switchTrack,
          {
            backgroundColor: progress.interpolate({
              inputRange: [0, 1],
              outputRange: [colors.borderDefault, colors.purplePrimary],
            }),
          },
        ]}
      >
        <Animated.View
          style={[
            styles.switchThumb,
            {
              transform: [
                {
                  translateX: progress.interpolate({
                    inputRange: [0, 1],
                    outputRange: [3, 3 + THUMB_TRAVEL],
                  }),
                },
              ],
            },
          ]}
        />
      </Animated.View>
    </Pressable>
  );
}

type EventFormProps = {
  title: string;
  actionLabel: string;
  event?: Event | null;
  saving: boolean;
  error: string | null;
  onCancel: () => void;
  onSubmit: (values: EventWriteInput) => void;
};

export function EventForm({
  title,
  actionLabel,
  event,
  saving,
  error,
  onCancel,
  onSubmit,
}: EventFormProps) {
  const [eventTitle, setEventTitle] = useState(event?.title ?? '');
  const [description, setDescription] = useState(event?.description ?? '');
  const [date, setDate] = useState<Date | null>(
    event ? parseEventDate(event.event_date) : null
  );
  const [time, setTime] = useState<Date | null>(
    event ? parseEventTime(event.event_date, event.start_time) : null
  );
  const [location, setLocation] = useState(event?.location ?? '');
  const [dressCode, setDressCode] = useState<DressCode | null>(() => {
    const value = event?.dress_code ?? null;
    return isDressCode(value) ? value : null;
  });
  const [mandatory, setMandatory] = useState(event?.is_mandatory ?? true);

  const titleTrimmed = eventTitle.trim();
  const locationTrimmed = location.trim();
  const canSubmit =
    !!titleTrimmed &&
    !!date &&
    !!time &&
    !!locationTrimmed &&
    !!dressCode &&
    !saving;

  function handleSubmit() {
    if (!canSubmit || !date || !time || !dressCode) {
      return;
    }

    onSubmit({
      title: titleTrimmed,
      description: description.trim() || null,
      event_date: toEventDateParam(date),
      start_time: toEventTimeParam(time),
      dress_code: dressCode,
      location: locationTrimmed,
      is_mandatory: mandatory,
    });
  }

  return (
    <View style={styles.screen}>
      <EventFormNav
        actionDisabled={!canSubmit}
        actionLabel={actionLabel}
        onAction={handleSubmit}
        onCancel={onCancel}
        title={title}
      />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.block}>
            <Text style={styles.label}>Title</Text>
            <TextInput
              autoCapitalize="sentences"
              onChangeText={setEventTitle}
              placeholder="e.g. Chapter meeting"
              placeholderTextColor={colors.textMuted}
              style={styles.input}
              value={eventTitle}
            />
          </View>
          <View style={styles.block}>
            <Text style={styles.label}>Description</Text>
            <TextInput
              autoCapitalize="sentences"
              multiline
              onChangeText={setDescription}
              placeholder="What's this event about?"
              placeholderTextColor={colors.textMuted}
              style={[styles.input, styles.textarea]}
              textAlignVertical="top"
              value={description}
            />
          </View>
          <EventDateTimeFields
            date={date}
            onChangeDate={setDate}
            onChangeTime={setTime}
            time={time}
          />
          <View style={styles.block}>
            <Text style={styles.label}>Location / room</Text>
            <View style={styles.locationRow}>
              <Feather color={colors.textMuted} name="map-pin" size={16} />
              <TextInput
                autoCapitalize="words"
                onChangeText={setLocation}
                placeholder="e.g. HUB 214"
                placeholderTextColor={colors.textMuted}
                style={styles.locationInput}
                value={location}
              />
            </View>
          </View>
          <View style={styles.block}>
            <Text style={styles.label}>Dress code</Text>
            <DressCodeControl
              disabled={saving}
              onChange={setDressCode}
              value={dressCode}
            />
          </View>
          <View style={styles.toggleCard}>
            <View style={styles.toggleCopy}>
              <Text style={styles.toggleTitle}>Mandatory attendance</Text>
              <Text style={styles.toggleSubtitle}>
                Required for all actives
              </Text>
            </View>
            <AttendanceToggle onValueChange={setMandatory} value={mandatory} />
          </View>
          {error ? <Text style={styles.error}>{error}</Text> : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.surfaceCard,
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  content: {
    paddingBottom: 40,
    paddingHorizontal: spacing.screen,
    paddingTop: 16,
  },
  block: {
    marginBottom: 16,
  },
  label: {
    color: colors.textMuted,
    ...type.sectionLabel,
    marginBottom: 8,
  },
  input: {
    backgroundColor: colors.surfacePage,
    borderColor: colors.borderDefault,
    borderRadius: radii.input,
    borderWidth: StyleSheet.hairlineWidth,
    color: colors.textPrimary,
    ...type.body,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  textarea: {
    minHeight: 88,
  },
  locationRow: {
    alignItems: 'center',
    backgroundColor: colors.surfacePage,
    borderColor: colors.borderDefault,
    borderRadius: radii.input,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 14,
  },
  locationInput: {
    color: colors.textPrimary,
    flex: 1,
    ...type.body,
    paddingVertical: 12,
  },
  toggleCard: {
    alignItems: 'center',
    backgroundColor: colors.surfacePage,
    borderColor: colors.borderDefault,
    borderRadius: radii.card,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  toggleCopy: {
    flex: 1,
  },
  toggleTitle: {
    color: colors.textPrimary,
    ...type.cardTitle,
  },
  toggleSubtitle: {
    color: colors.textMuted,
    ...type.meta,
    marginTop: 2,
  },
  switchTrack: {
    borderRadius: 16,
    height: 32,
    justifyContent: 'center',
    width: 52,
  },
  switchThumb: {
    backgroundColor: colors.white,
    borderRadius: 13,
    height: 26,
    position: 'absolute',
    width: 26,
  },
  error: {
    color: colors.destructiveText,
    ...type.body,
    marginTop: 12,
  },
});
