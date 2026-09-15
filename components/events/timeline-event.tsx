import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Event } from '../../types';
import { formatEventDateLabel } from '../../lib/dates';
import { colors, radii, type } from '../../lib/theme';
import { TagChip } from './tag-chip';

type TimelineEventProps = {
  event: Event;
  isLast: boolean;
  isNext?: boolean;
  onPress: () => void;
};

export function TimelineEvent({
  event,
  isLast,
  isNext = false,
  onPress,
}: TimelineEventProps) {
  return (
    <View style={styles.row}>
      <View style={styles.gutter}>
        <View style={[styles.dot, isNext ? styles.dotNext : null]} />
        {isLast ? null : <View style={styles.line} />}
      </View>
      <View style={styles.body}>
        <Text style={styles.when}>{formatEventDateLabel(event)}</Text>
        <Pressable onPress={onPress} style={styles.card}>
          <Text style={styles.title}>{event.title}</Text>
          {event.description ? (
            <Text numberOfLines={1} style={styles.description}>
              {event.description}
            </Text>
          ) : null}
          <View style={styles.chips}>
            {event.dress_code ? (
              <TagChip icon="shirt" label={event.dress_code} outlined />
            ) : null}
            {event.location ? (
              <TagChip icon="map-pin" label={event.location} outlined />
            ) : null}
          </View>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
  },
  gutter: {
    alignItems: 'center',
    width: 20,
  },
  dot: {
    backgroundColor: colors.purplePrimary,
    borderRadius: 5,
    height: 10,
    marginTop: 4,
    width: 10,
  },
  dotNext: {
    backgroundColor: colors.goldAccent,
  },
  line: {
    backgroundColor: colors.borderDefault,
    flex: 1,
    marginTop: 4,
    width: StyleSheet.hairlineWidth,
  },
  body: {
    flex: 1,
    paddingBottom: 16,
    paddingLeft: 12,
  },
  when: {
    color: colors.textMuted,
    ...type.meta,
    marginBottom: 8,
  },
  card: {
    backgroundColor: colors.surfaceCard,
    borderColor: colors.borderDefault,
    borderRadius: radii.card,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 14,
  },
  title: {
    color: colors.textPrimary,
    ...type.cardTitle,
  },
  description: {
    color: colors.textMuted,
    ...type.body,
    marginTop: 4,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 10,
  },
});
