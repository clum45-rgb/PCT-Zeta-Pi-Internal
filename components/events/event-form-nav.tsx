import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, type } from '../../lib/theme';
import { DiscardChangesModal } from '../ui';

type EventFormNavProps = {
  title: string;
  actionLabel: string;
  actionDisabled: boolean;
  onCancel: () => void;
  onAction: () => void;
};

export function EventFormNav({
  title,
  actionLabel,
  actionDisabled,
  onCancel,
  onAction,
}: EventFormNavProps) {
  const insets = useSafeAreaInsets();
  const [confirmDiscard, setConfirmDiscard] = useState(false);

  return (
    <View style={[styles.bar, { paddingTop: insets.top + 8 }]}>
      <Pressable
        accessibilityLabel="Cancel"
        hitSlop={8}
        onPress={() => setConfirmDiscard(true)}
        style={styles.side}
      >
        <Text style={styles.cancel}>Cancel</Text>
      </Pressable>
      <Text style={styles.title}>{title}</Text>
      <Pressable
        accessibilityLabel={actionLabel}
        disabled={actionDisabled}
        hitSlop={8}
        onPress={onAction}
        style={styles.side}
      >
        <Text
          style={[styles.action, actionDisabled ? styles.actionMuted : null]}
        >
          {actionLabel}
        </Text>
      </Pressable>
      <DiscardChangesModal
        onDiscard={() => {
          setConfirmDiscard(false);
          onCancel();
        }}
        onKeep={() => setConfirmDiscard(false)}
        visible={confirmDiscard}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    alignItems: 'center',
    backgroundColor: colors.surfaceCard,
    flexDirection: 'row',
    paddingBottom: 12,
    paddingHorizontal: 8,
  },
  side: {
    minWidth: 72,
    paddingHorizontal: 8,
  },
  title: {
    color: colors.textPrimary,
    flex: 1,
    ...type.screenTitle,
    textAlign: 'center',
  },
  cancel: {
    color: colors.textSecondary,
    fontSize: 16,
    fontWeight: '400',
  },
  action: {
    color: colors.purplePrimary,
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'right',
  },
  actionMuted: {
    color: colors.textMuted,
    fontWeight: '500',
  },
});
