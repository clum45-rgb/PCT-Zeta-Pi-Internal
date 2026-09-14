import { StyleSheet, Text, TextInput, View } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import { colors, radii, type } from '../../lib/theme';

type EditableFieldProps = {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  autoCapitalize?: 'none' | 'words' | 'sentences';
  keyboardType?: 'default' | 'phone-pad';
  placeholder?: string;
  textContentType?: 'givenName' | 'familyName' | 'telephoneNumber';
};

export function EditableField({
  label,
  value,
  onChangeText,
  autoCapitalize = 'sentences',
  keyboardType = 'default',
  placeholder,
  textContentType,
}: EditableFieldProps) {
  return (
    <View style={styles.block}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        autoCapitalize={autoCapitalize}
        keyboardType={keyboardType}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        style={styles.input}
        textContentType={textContentType}
        value={value}
      />
    </View>
  );
}

type LockedFieldProps = {
  label: string;
  value: string;
  helper: string;
};

export function LockedField({ label, value, helper }: LockedFieldProps) {
  return (
    <View style={styles.block}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.lockedRow}>
        <Text style={styles.lockedValue}>{value}</Text>
        <Feather color={colors.textMuted} name="lock" size={16} />
      </View>
      <Text style={styles.helper}>{helper}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  block: {
    marginBottom: 16,
  },
  label: {
    color: colors.textMuted,
    ...type.sectionLabel,
    marginBottom: 8,
  },
  input: {
    backgroundColor: colors.surfacePage,
    borderColor: colors.borderDefault,
    borderRadius: radii.input,
    borderWidth: StyleSheet.hairlineWidth,
    color: colors.textPrimary,
    ...type.body,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  lockedRow: {
    alignItems: 'center',
    backgroundColor: colors.surfaceCardAlt,
    borderColor: colors.borderDefault,
    borderRadius: radii.input,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  lockedValue: {
    color: colors.textMuted,
    flex: 1,
    ...type.body,
  },
  helper: {
    color: colors.textMuted,
    ...type.meta,
    marginTop: 6,
  },
});
