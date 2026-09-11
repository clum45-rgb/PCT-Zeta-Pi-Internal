import { Pressable, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import type { Event } from '../types';
import { formatDateTimeLocation } from '../lib/dates';
import { cardShadow, colors, radii } from '../lib/theme';
import { TagChip } from './tag-chip';

type NextEventCardProps = {
  event: Event | null;
  onCheckIn: (eventId: string) => void;
};

export function NextEventCard({ event, onCheckIn }: NextEventCardProps) {
  if (!event) {
    return (
      <View style={styles.card}>
        <Text style={styles.label}>NEXT EVENT</Text>
        <Text style={styles.empty}>No upcoming events in the next 7 days.</Text>
      </View>
    );
  }

  return (
    <View style={styles.card}>
      <Text style={styles.label}>NEXT EVENT</Text>
      <Text style={styles.title}>{event.title}</Text>
      <Text style={styles.meta}>{formatDateTimeLocation(event)}</Text>
      <View style={styles.chips}>
        {event.dress_code ? (
          <TagChip icon="shirt" label={event.dress_code} />
        ) : null}
        {event.location ? (
          <TagChip icon="map-pin" label={event.location} />
        ) : null}
      </View>
      <Pressable onPress={() => onCheckIn(event.id)} style={styles.button}>
        <Ionicons color={colors.white} name="qr-code-outline" size={18} />
        <Text style={styles.buttonText}>Check in</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: radii.card,
    ...cardShadow,
    marginHorizontal: 20,
    marginTop: -36,
    padding: 16,
  },
  label: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 1,
    marginBottom: 8,
  },
  title: {
    color: colors.text,
    fontSize: 22,
    fontWeight: '500',
    marginBottom: 6,
  },
  meta: {
    color: colors.textMuted,
    fontSize: 14,
    marginBottom: 12,
  },
  empty: {
    color: colors.textMuted,
    fontSize: 15,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  button: {
    alignItems: 'center',
    backgroundColor: colors.purple,
    borderRadius: radii.button,
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
    paddingVertical: 13,
  },
  buttonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
});
