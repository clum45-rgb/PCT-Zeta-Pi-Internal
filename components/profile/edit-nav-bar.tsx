import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Feather from '@expo/vector-icons/Feather';
import { colors, type } from '../../lib/theme';

type EditNavBarProps = {
  title: string;
  saveDisabled: boolean;
  onBack: () => void;
  onSave: () => void;
};

export function EditNavBar({
  title,
  saveDisabled,
  onBack,
  onSave,
}: EditNavBarProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.bar, { paddingTop: insets.top + 8 }]}>
      <Pressable
        accessibilityLabel="Go back"
        hitSlop={8}
        onPress={onBack}
        style={styles.side}
      >
        <Feather color={colors.textPrimary} name="chevron-left" size={20} />
      </Pressable>
      <Text style={styles.title}>{title}</Text>
      <Pressable
        disabled={saveDisabled}
        hitSlop={8}
        onPress={onSave}
        style={styles.side}
      >
        <Text style={[styles.save, saveDisabled ? styles.saveMuted : null]}>
          Save
        </Text>
      </Pressable>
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
    minWidth: 56,
    paddingHorizontal: 8,
  },
  title: {
    color: colors.textPrimary,
    flex: 1,
    ...type.screenTitle,
    textAlign: 'center',
  },
  save: {
    color: colors.purplePrimary,
    fontSize: 16,
    fontWeight: '500',
    textAlign: 'right',
  },
  saveMuted: {
    color: colors.textMuted,
  },
});
