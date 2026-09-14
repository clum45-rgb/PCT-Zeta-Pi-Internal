import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Feather from '@expo/vector-icons/Feather';
import type { Event } from '../../types';
import { formatDateTimeLocation } from '../../lib/dates';
import { colors, radii, spacing } from '../../lib/theme';

type EventDetailsHeaderProps = {
  event: Event;
  onBack: () => void;
};

export function EventDetailsHeader({ event, onBack }: EventDetailsHeaderProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.banner, { paddingTop: insets.top + 8 }]}>
      <View style={styles.topRow}>
        <Pressable
          accessibilityLabel="Go back"
          hitSlop={8}
          onPress={onBack}
          style={styles.back}
        >
          <Feather color={colors.textOnPurple} name="chevron-left" size={22} />
        </Pressable>
        <Text style={styles.screenLabel}>Event details</Text>
        <View style={styles.back} />
      </View>
      <Text style={styles.title}>{event.title}</Text>
      <Text style={styles.meta}>{formatDateTimeLocation(event)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: colors.purplePrimary,
    borderBottomLeftRadius: radii.banner,
    borderBottomRightRadius: radii.banner,
    paddingBottom: 20,
    paddingHorizontal: spacing.screen,
  },
  topRow: {
    alignItems: 'center',
    flexDirection: 'row',
    marginBottom: 16,
  },
  back: {
    minWidth: 32,
  },
  screenLabel: {
    color: 'rgba(255,255,255,0.72)',
    flex: 1,
    fontSize: 12,
    fontWeight: '400',
    textAlign: 'center',
  },
  title: {
    color: colors.textOnPurple,
    fontSize: 18,
    fontWeight: '500',
  },
  meta: {
    color: 'rgba(255,255,255,0.72)',
    fontSize: 13,
    fontWeight: '400',
    marginTop: 6,
  },
});
