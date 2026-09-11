import { Pressable, StyleSheet, Text, View } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import type { Event } from '../types';
import { formatDayName } from '../lib/dates';
import { colors } from '../lib/theme';

type WeekEventRowProps = {
  event: Event;
  onPress: () => void;
};

export function WeekEventRow({ event, onPress }: WeekEventRowProps) {
  const dress = event.dress_code ? ` · ${event.dress_code}` : '';

  return (
    <Pressable onPress={onPress} style={styles.row}>
      <View style={styles.iconWrap}>
        <Feather color={colors.purple} name="calendar" size={16} />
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
    paddingVertical: 12,
  },
  iconWrap: {
    alignItems: 'center',
    backgroundColor: colors.chipBg,
    borderRadius: 10,
    height: 36,
    justifyContent: 'center',
    width: 36,
  },
  copy: {
    flex: 1,
  },
  title: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '500',
  },
  meta: {
    color: colors.textMuted,
    fontSize: 13,
    marginTop: 2,
  },
});
