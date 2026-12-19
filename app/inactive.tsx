import { Pressable, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import Feather from '@expo/vector-icons/Feather';
import { supabase } from '../lib/supabase';
import { colors, radii, spacing } from '../lib/theme';

export default function InactiveScreen() {
  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />
      <View style={styles.card}>
        <Text style={styles.message}>
          You are Inactive. Come Back to PCT soon!
        </Text>
        <Pressable
          accessibilityLabel="Log out"
          accessibilityRole="button"
          onPress={() => supabase.auth.signOut()}
          style={({ pressed }) => [
            styles.logOut,
            pressed ? styles.pressed : null,
          ]}
        >
          <Feather color={colors.destructiveText} name="log-out" size={16} />
          <Text style={styles.logOutText}>Log out</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    alignItems: 'center',
    backgroundColor: '#E5E7EB',
    flex: 1,
    justifyContent: 'center',
    padding: spacing.screen,
  },
  card: {
    alignItems: 'center',
    gap: 24,
    maxWidth: 360,
    width: '100%',
  },
  message: {
    color: colors.textPrimary,
    fontSize: 18,
    fontWeight: '600',
    lineHeight: 26,
    textAlign: 'center',
  },
  logOut: {
    alignItems: 'center',
    backgroundColor: colors.surfaceCard,
    borderColor: colors.borderDefault,
    borderRadius: radii.button,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
    minWidth: 160,
    paddingHorizontal: 24,
    paddingVertical: 14,
  },
  logOutText: {
    color: colors.destructiveText,
    fontSize: 15,
    fontWeight: '500',
  },
  pressed: {
    opacity: 0.75,
  },
});
