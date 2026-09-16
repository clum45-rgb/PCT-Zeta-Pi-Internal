import { Pressable, StyleSheet, Text, View } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import type { Event } from '../../types';
import { formatDateTimeLocation } from '../../lib/dates';
import { formatDressCode } from '../../lib/dress-code';
import { cardShadow, colors, radii, spacing, type } from '../../lib/theme';
import { TagChip } from './tag-chip';

type NextEventCardProps = {
  event: Event | null;
  onSeeDetails: (eventId: string) => void;
};

export function NextEventCard({ event, onSeeDetails }: NextEventCardProps) {
  const attire = formatDressCode(event?.dress_code ?? null);

  if (!event) {
    return (
      <View style={styles.card}>
        <Text style={styles.label}>Next event</Text>
        <Text style={styles.empty}>No upcoming events in the next 7 days.</Text>
      </View>
    );
  }

  return (
    <View style={styles.card}>
      <Text style={styles.label}>Next event</Text>
      <Text style={styles.title}>{event.title}</Text>
      <Text style={styles.meta}>{formatDateTimeLocation(event)}</Text>
      <View style={styles.chips}>
        {attire ? <TagChip icon="shirt" label={attire} /> : null}
        {event.location ? (
          <TagChip icon="map-pin" label={event.location} />
        ) : null}
      </View>
      <Pressable onPress={() => onSeeDetails(event.id)} style={styles.button}>
        <Feather color={colors.textOnPurple} name="arrow-right" size={16} />
        <Text style={styles.buttonText}>See details</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surfaceCard,
    borderRadius: radii.card,
    ...cardShadow,
    marginHorizontal: spacing.screen,
    marginTop: -36,
    padding: spacing.card,
  },
  label: {
    color: colors.textMuted,
    ...type.sectionLabel,
    marginBottom: 8,
  },
  title: {
    color: colors.textPrimary,
    ...type.cardTitle,
    marginBottom: 6,
  },
  meta: {
    color: colors.textMuted,
    ...type.body,
    marginBottom: 12,
  },
  empty: {
    color: colors.textMuted,
    ...type.body,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 14,
  },
  button: {
    alignItems: 'center',
    backgroundColor: colors.purplePrimary,
    borderRadius: radii.button,
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
    paddingVertical: 12,
  },
  buttonText: {
    color: colors.textOnPurple,
    fontSize: 15,
    fontWeight: '500',
  },
});
