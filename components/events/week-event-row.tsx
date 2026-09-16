import { Pressable, StyleSheet, Text, View } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import type { Event } from '../../types';
import { formatDayName } from '../../lib/dates';
import { formatDressCode } from '../../lib/dress-code';
import { colors, type } from '../../lib/theme';

type WeekEventRowProps = {
  event: Event;
  onPress: () => void;
};

export function WeekEventRow({ event, onPress }: WeekEventRowProps) {
  const dressLabel = formatDressCode(event.dress_code);
  const dress = dressLabel ? ` · ${dressLabel}` : '';

  return (
    <Pressable onPress={onPress} style={styles.row}>
      <View style={styles.iconWrap}>
        <Feather color={colors.purplePrimary} name="calendar" size={16} />
      </View>
      <View style={styles.copy}>
        <Text style={styles.title}>{event.title}</Text>
        <Text style={styles.meta}>
          {formatDayName(event)}
          {dress}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
    paddingVertical: 10,
  },
  iconWrap: {
    alignItems: 'center',
    backgroundColor: colors.surfaceCardAlt,
    borderRadius: 10,
    height: 36,
    justifyContent: 'center',
    width: 36,
  },
  copy: {
    flex: 1,
  },
  title: {
    color: colors.textPrimary,
    ...type.cardTitle,
  },
  meta: {
    color: colors.textMuted,
    ...type.meta,
    marginTop: 2,
  },
});
