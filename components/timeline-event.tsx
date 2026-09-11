import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Event } from '../types';
import { formatEventDateLabel } from '../lib/dates';
import { cardShadow, colors, radii } from '../lib/theme';
import { TagChip } from './tag-chip';

type TimelineEventProps = {
  event: Event;
  isLast: boolean;
  onPress: () => void;
};

export function TimelineEvent({ event, isLast, onPress }: TimelineEventProps) {
  return (
    <View style={styles.row}>
      <View style={styles.gutter}>
        <View style={styles.dot} />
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
    backgroundColor: colors.purple,
    borderRadius: 5,
    height: 10,
    marginTop: 4,
    width: 10,
  },
  line: {
    backgroundColor: '#D1D5DB',
    flex: 1,
    marginTop: 4,
    width: 2,
  },
  body: {
    flex: 1,
    paddingBottom: 20,
    paddingLeft: 12,
  },
  when: {
    color: colors.textMuted,
    fontSize: 12,
    marginBottom: 8,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: radii.card,
    ...cardShadow,
    padding: 14,
  },
  title: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '600',
  },
  description: {
    color: colors.textMuted,
    fontSize: 13,
    marginTop: 4,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 10,
  },
});
