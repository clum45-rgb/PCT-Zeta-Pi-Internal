import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { colors, radii } from '../../lib/theme';

type PasswordFieldProps = {
  autoComplete?: 'password' | 'new-password' | 'current-password';
  onChangeText: (value: string) => void;
  placeholder: string;
  value: string;
};

export function PasswordField({
  autoComplete = 'password',
  onChangeText,
  placeholder,
  value,
}: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);

  return (
    <View style={styles.field}>
      <TextInput
        autoCapitalize="none"
        autoComplete={autoComplete}
        autoCorrect={false}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        secureTextEntry={!visible}
        style={styles.input}
        textContentType={
          autoComplete === 'new-password' ? 'newPassword' : 'password'
        }
        value={value}
      />
      <Pressable
        accessibilityLabel={visible ? 'Hide password' : 'Show password'}
        accessibilityRole="button"
        hitSlop={8}
        onPress={() => setVisible((current) => !current)}
        style={styles.toggle}
      >
        <Feather
          color={colors.textSecondary}
          name={visible ? 'eye-off' : 'eye'}
          size={18}
        />
        <Text style={styles.toggleText}>{visible ? 'Hide' : 'Show'}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    backgroundColor: colors.surfaceCard,
    borderColor: colors.borderDefault,
    borderRadius: radii.input,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: 12,
  },
  input: {
    color: colors.textPrimary,
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  toggle: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 4,
    paddingVertical: 8,
  },
  toggleText: {
    color: colors.textSecondary,
    fontSize: 13,
    fontWeight: '500',
  },
});
