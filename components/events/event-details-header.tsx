import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Feather from '@expo/vector-icons/Feather';
import Ionicons from '@expo/vector-icons/Ionicons';
import type { Event } from '../../types';
import { formatDateTimeLocation } from '../../lib/dates';
import { formatDressCode } from '../../lib/dress-code';
import { colors, radii, spacing } from '../../lib/theme';

type EventDetailsHeaderProps = {
  event: Event;
  canManage?: boolean;
  onBack: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
};

export function EventDetailsHeader({
  event,
  canManage = false,
  onBack,
  onEdit,
  onDelete,
}: EventDetailsHeaderProps) {
  const insets = useSafeAreaInsets();
  const attire = formatDressCode(event.dress_code);

  return (
    <View style={[styles.banner, { paddingTop: insets.top + 8 }]}>
      <View style={styles.topRow}>
        <Pressable
          accessibilityLabel="Go back"
          hitSlop={8}
          onPress={onBack}
          style={styles.side}
        >
          <Feather color={colors.textOnPurple} name="chevron-left" size={22} />
        </Pressable>
        <Text style={styles.screenLabel}>Event details</Text>
        {canManage ? (
          <View style={styles.actions}>
            <Pressable
              accessibilityLabel="Edit event"
              accessibilityRole="button"
              onPress={onEdit}
              style={styles.editButton}
            >
              <Text style={styles.buttonLabel}>Edit</Text>
            </Pressable>
            <Pressable
              accessibilityLabel="Delete event"
              accessibilityRole="button"
              onPress={onDelete}
              style={styles.deleteButton}
            >
              <Text style={styles.buttonLabel}>Delete</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.side} />
        )}
      </View>
      <Text style={styles.title}>{event.title}</Text>
      <Text style={styles.meta}>{formatDateTimeLocation(event)}</Text>
      <View style={styles.metaRow}>
        {attire ? (
          <View style={styles.metaItem}>
            <Ionicons
              color="rgba(255,255,255,0.72)"
              name="shirt-outline"
              size={14}
            />
            <Text style={styles.attireText}>{attire}</Text>
          </View>
        ) : null}
        <View style={styles.metaItem}>
          <Feather
            color="rgba(255,255,255,0.72)"
            name={event.is_mandatory ? 'alert-circle' : 'minus-circle'}
            size={14}
          />
          <Text style={styles.attireText}>
            {event.is_mandatory ? 'Mandatory' : 'Optional'}
          </Text>
        </View>
      </View>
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
  side: {
    minWidth: 72,
  },
  screenLabel: {
    color: 'rgba(255,255,255,0.72)',
    flex: 1,
    fontSize: 12,
    fontWeight: '400',
    textAlign: 'center',
  },
  actions: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'flex-end',
  },
  editButton: {
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderRadius: radii.button,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  deleteButton: {
    backgroundColor: colors.destructiveAction,
    borderRadius: radii.button,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  buttonLabel: {
    color: colors.textOnPurple,
    fontSize: 13,
    fontWeight: '600',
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
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
    marginTop: 8,
  },
  metaItem: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 6,
  },
  attireText: {
    color: 'rgba(255,255,255,0.72)',
    fontSize: 13,
    fontWeight: '400',
  },
});
