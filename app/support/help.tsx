import { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import { detectMobileWebPlatform, PwaInstallModal } from '../../components/ui';
import { colors, radii, spacing, type } from '../../lib/theme';

export default function HelpScreen() {
  const [guideOpen, setGuideOpen] = useState(false);
  const canShowGuide = detectMobileWebPlatform(true) !== null;

  return (
    <View style={styles.screen}>
      {canShowGuide ? (
        <Pressable
          accessibilityRole="button"
          onPress={() => setGuideOpen(true)}
          style={({ pressed }) => [styles.row, pressed ? styles.pressed : null]}
        >
          <View style={styles.icon}>
            <Feather color={colors.purplePrimary} name="smartphone" size={18} />
          </View>
          <View style={styles.copy}>
            <Text style={styles.title}>Add to Home Screen</Text>
            <Text style={styles.subtitle}>
              See the steps to install PCT Zeta Pi on your phone.
            </Text>
          </View>
          <Feather color={colors.textMuted} name="chevron-right" size={18} />
        </Pressable>
      ) : (
        <Text style={styles.muted}>
          {Platform.OS === 'web'
            ? 'Open Help on your phone to see how to add PCT Zeta Pi to your home screen.'
            : 'You’re already using the installed PCT Zeta Pi app.'}
        </Text>
      )}
      <PwaInstallModal
        enabled={guideOpen}
        onClose={() => setGuideOpen(false)}
        replay
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.surfacePage,
    flex: 1,
    padding: spacing.screen,
  },
  row: {
    alignItems: 'center',
    backgroundColor: colors.surfaceCard,
    borderRadius: radii.card,
    flexDirection: 'row',
    gap: 12,
    padding: spacing.card,
  },
  pressed: {
    opacity: 0.75,
  },
  icon: {
    alignItems: 'center',
    backgroundColor: 'rgba(46, 32, 101, 0.1)',
    borderRadius: 18,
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
  subtitle: {
    color: colors.textMuted,
    ...type.meta,
    marginTop: 2,
  },
  muted: {
    color: colors.textMuted,
    ...type.body,
  },
});
